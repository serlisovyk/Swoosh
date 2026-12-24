import { Injectable } from '@nestjs/common'
import { asc, eq } from 'drizzle-orm'
import type { Transaction } from '@/common/database'
import { orderItems, orders } from './orders.tables'
import { ORDER_NOT_INSERTED_MESSAGE } from './orders.constants'
import type { NewOrderRow, OrderLine, OrderWithItems } from './orders.types'

@Injectable()
export class OrdersRepository {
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
    const [order] = await transaction.insert(orders).values(row).returning()

    if (!order) throw new Error(ORDER_NOT_INSERTED_MESSAGE)

    const items = await transaction
      .insert(orderItems)
      .values(lines.map((line) => ({ ...line, orderId: order.id })))
      .returning()

    return { order, items }
  }
}
