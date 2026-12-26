import { Injectable } from '@nestjs/common'
import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNull,
  lte,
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
import { isFoundBy, isOwnedBy } from './orders.utils'
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  type PaymentStatus,
} from './orders.enums'
import type {
  NewOrderRow,
  OrderFilter,
  OrderItemRow,
  OrderLine,
  OrderRow,
  OrderStatusChange,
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
    { status, search }: OrderFilter,
    window: PageWindow,
  ): Promise<Page<OrderRow>> {
    const byStatus = status ? eq(orders.status, status) : undefined
    const bySearch = search ? isFoundBy(search) : undefined

    return this.findPageWhere(and(byStatus, bySearch), window)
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

  findByRequest(requestId: string): Promise<OrderRow[]> {
    return this.databaseService.db
      .select()
      .from(orders)
      .where(eq(orders.requestId, requestId))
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
    const { db } = this.databaseService

    const lines = db
      .select({
        sum: sql`sum(${orderItems.price} * ${orderItems.quantity})`.as('sum'),
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, orders.id))
      .as('lines')

    const orderTotal = sql`${lines.sum} - ${orders.promoDiscount} + ${orders.deliveryPrice}`

    const isPlaced = and(
      gte(orders.createdAt, since),
      ne(orders.status, ORDER_STATUS.CANCELLED),
    )

    const [totals] = await db
      .select({
        count: count(),
        total: sql`coalesce(sum(${orderTotal}), 0)`.mapWith(Number),
      })
      .from(orders)
      .innerJoinLateral(lines, sql`true`)
      .where(isPlaced)

    return totals ?? { count: 0, total: 0 }
  }

  async findUnpaidIds(createdBefore: Date, limit: number): Promise<string[]> {
    const isUnpaidInTime = and(
      eq(orders.status, ORDER_STATUS.PROCESSING),
      eq(orders.paymentStatus, PAYMENT_STATUS.UNPAID),
      lte(orders.createdAt, createdBefore),
    )

    const found = await this.databaseService.db
      .select({ id: orders.id })
      .from(orders)
      .where(isUnpaidInTime)
      .orderBy(asc(orders.createdAt), asc(orders.id))
      .limit(limit)

    return found.map(({ id }) => id)
  }

  async lockByUserId(userId: string, transaction: Transaction): Promise<void> {
    await transaction
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(orders.id)
      .for('no key update')
  }

  async savePaymentStatus(
    id: string,
    paymentStatus: PaymentStatus,
    transaction: Transaction,
  ): Promise<OrderRow | undefined> {
    const [order] = await transaction
      .update(orders)
      .set({ paymentStatus })
      .where(eq(orders.id, id))
      .returning()

    return order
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

  async findByRequestId(
    requestId: string,
    transaction: Transaction,
  ): Promise<OrderWithItems | undefined> {
    const [order] = await transaction
      .select()
      .from(orders)
      .where(eq(orders.requestId, requestId))

    if (!order) return

    const items = await transaction
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id))
      .orderBy(asc(orderItems.position))

    return { order, items }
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
  ): Promise<Page<OrderRow>> {
    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(orders)
        .where(filter)
        .orderBy(desc(orders.createdAt), desc(orders.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(orders, filter),
    ])

    return { items, total }
  }
}
