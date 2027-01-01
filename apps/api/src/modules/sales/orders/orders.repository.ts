import { Injectable } from '@nestjs/common'
import {
  and,
  asc,
  count,
  eq,
  gte,
  inArray,
  isNull,
  ne,
  notInArray,
  or,
  sql,
  type SQL,
} from 'drizzle-orm'
import {
  DatabaseService,
  type Transaction,
  requireInsertedRow,
} from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import type { User } from '@/modules/identity/users'
import { orderItems, orders } from './orders.tables'
import type { OrderStatusCount } from './orders.models'
import { isOwnedBy } from './order-buyer.utils'
import {
  isKeptOrder,
  toListFilter,
  toListOrder,
  toOrderTotal,
} from './orders.utils'
import { ORDER_STATUS } from './orders.enums'
import type {
  NewOrderRow,
  OrderFilter,
  OrderListQuery,
  OrderItemRow,
  OrderLine,
  OrderRow,
  OrderStatusChange,
  OrderSummary,
  OrderTotals,
  OrderWithItems,
  StatusGuard,
} from './orders.types'

@Injectable()
export class OrdersRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findOwnedPage(user: User, window: PageWindow): Promise<Page<OrderRow>> {
    return this.findPageWhere(isOwnedBy(user), window)
  }

  findPage(
    { sort, ...filter }: OrderListQuery,
    window: PageWindow,
  ): Promise<Page<OrderRow>> {
    return this.findPageWhere(toListFilter(filter), window, toListOrder(sort))
  }

  count(filter: OrderFilter, transaction: Transaction): Promise<number> {
    return transaction.$count(orders, toListFilter(filter))
  }

  findAll(
    { sort, ...filter }: OrderListQuery,
    transaction: Transaction,
  ): Promise<OrderRow[]> {
    return transaction
      .select()
      .from(orders)
      .where(toListFilter(filter))
      .orderBy(...toListOrder(sort))
  }

  countByStatus(filter: OrderFilter): Promise<OrderStatusCount[]> {
    return this.databaseService.db
      .select({ status: orders.status, count: count() })
      .from(orders)
      .where(toListFilter(filter))
      .groupBy(orders.status)
  }

  findById(id: string): Promise<OrderRow[]> {
    return this.databaseService.db
      .select()
      .from(orders)
      .where(eq(orders.id, id))
  }

  findOwned(id: string, user: User): Promise<OrderRow[]> {
    return this.databaseService.db
      .select()
      .from(orders)
      .where(and(eq(orders.id, id), isOwnedBy(user)))
  }

  findByRequest(
    requestId: string,
    transaction?: Transaction,
  ): Promise<OrderRow[]> {
    const executor = transaction ?? this.databaseService.db

    return executor.select().from(orders).where(eq(orders.requestId, requestId))
  }

  async lockById(
    id: string,
    transaction: Transaction,
  ): Promise<OrderRow | undefined> {
    const [order] = await transaction
      .select()
      .from(orders)
      .where(eq(orders.id, id))
      .for('no key update')

    return order
  }

  async sumPlacedSince(since: Date): Promise<OrderTotals> {
    const isPlaced = and(
      gte(orders.createdAt, since),
      ne(orders.status, ORDER_STATUS.CANCELLED),
    )

    const [totals] = await this.databaseService.db
      .select({
        count: count(),
        total: sql`coalesce(sum(${toOrderTotal()}), 0)`.mapWith(Number),
      })
      .from(orders)
      .where(isPlaced)

    return totals ?? { count: 0, total: 0 }
  }

  async summarizeOwned(user: User): Promise<OrderSummary> {
    const isCounted = isKeptOrder()

    const [summary] = await this.databaseService.db
      .select({
        orderCount: count(),
        leftOutOrderCount:
          sql`count(*) - count(*) filter (where ${isCounted})`.mapWith(Number),
        orderTotal:
          sql`coalesce(sum(${toOrderTotal()}) filter (where ${isCounted}), 0)`.mapWith(
            Number,
          ),
      })
      .from(orders)
      .where(isOwnedBy(user))

    return summary ?? { orderCount: 0, leftOutOrderCount: 0, orderTotal: 0 }
  }

  async lockByUserId(userId: string, transaction: Transaction): Promise<void> {
    await transaction
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(orders.id)
      .for('no key update')
  }

  findByToken(token: string): Promise<OrderRow[]> {
    return this.databaseService.db
      .select()
      .from(orders)
      .where(eq(orders.accessToken, token))
  }

  async changeStatus(
    id: string,
    { sources, barredPaymentStatuses }: StatusGuard,
    change: OrderStatusChange,
    transaction: Transaction,
  ): Promise<OrderRow | undefined> {
    const isPaidAsNeeded = or(
      isNull(orders.paymentStatus),
      notInArray(orders.paymentStatus, barredPaymentStatuses),
    )

    const [order] = await transaction
      .update(orders)
      .set(change)
      .where(
        and(eq(orders.id, id), inArray(orders.status, sources), isPaidAsNeeded),
      )
      .returning()

    return order
  }

  async exists(id: string, transaction: Transaction): Promise<boolean> {
    const found = await transaction
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.id, id))

    return found.length > 0
  }

  async saveNote(
    id: string,
    note: string | null | undefined,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .update(orders)
      .set({ note, noteVersion: sql`${orders.noteVersion} + 1` })
      .where(eq(orders.id, id))
  }

  findItems(
    orderIds: string[],
    transaction?: Transaction,
  ): Promise<OrderItemRow[]> {
    const executor = transaction ?? this.databaseService.db

    return executor
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds))
      .orderBy(asc(orderItems.orderId), asc(orderItems.position))
  }

  async hasCompletedOrderWithProduct(
    user: User,
    productId: string,
  ): Promise<boolean> {
    const isCompletedWithProduct = and(
      isOwnedBy(user),
      eq(orders.status, ORDER_STATUS.COMPLETED),
      eq(orderItems.productId, productId),
    )

    const found = await this.databaseService.db
      .select({ id: orders.id })
      .from(orders)
      .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
      .where(isCompletedWithProduct)
      .limit(1)

    return found.length > 0
  }

  async insert(
    row: NewOrderRow,
    lines: OrderLine[],
    transaction: Transaction,
  ): Promise<OrderWithItems> {
    const rows = await transaction.insert(orders).values(row).returning()

    const order = requireInsertedRow(rows, 'order')

    const items = await transaction
      .insert(orderItems)
      .values(lines.map((line) => ({ ...line, orderId: order.id })))
      .returning()

    return { order, items }
  }

  private async findPageWhere(
    filter: SQL | undefined,
    { limit, offset }: PageWindow,
    order = toListOrder(),
  ): Promise<Page<OrderRow>> {
    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(orders)
        .where(filter)
        .orderBy(...order)
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(orders, filter),
    ])

    return { items, total }
  }
}
