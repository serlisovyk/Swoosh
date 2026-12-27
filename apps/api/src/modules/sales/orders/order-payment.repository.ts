import { Injectable } from '@nestjs/common'
import { and, asc, eq, lte } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { orders } from './orders.tables'
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  type PaymentStatus,
} from './orders.enums'
import type { OrderRow } from './orders.types'

@Injectable()
export class OrderPaymentRepository {
  constructor(private readonly databaseService: DatabaseService) {}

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
}
