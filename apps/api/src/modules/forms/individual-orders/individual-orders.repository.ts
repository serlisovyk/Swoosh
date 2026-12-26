import { Injectable } from '@nestjs/common'
import { desc, eq } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { individualOrders } from './individual-orders.tables'
import type { IndividualOrderInput } from './individual-orders.input'
import type { IndividualOrder } from './individual-orders.models'
import {
  INDIVIDUAL_ORDER_STATUS,
  type IndividualOrderStatus,
} from './individual-orders.enums'

@Injectable()
export class IndividualOrdersRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(
    row: IndividualOrderInput,
    transaction: Transaction,
  ): Promise<void> {
    await transaction.insert(individualOrders).values(row)
  }

  async findPage(
    status: IndividualOrderStatus | null | undefined,
    { limit, offset }: PageWindow,
  ): Promise<Page<IndividualOrder>> {
    const filter = status ? eq(individualOrders.status, status) : undefined

    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(individualOrders)
        .where(filter)
        .orderBy(desc(individualOrders.createdAt), desc(individualOrders.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(individualOrders, filter),
    ])

    return { items, total }
  }

  countNew(): Promise<number> {
    const isNew = eq(individualOrders.status, INDIVIDUAL_ORDER_STATUS.NEW)

    return this.databaseService.db.$count(individualOrders, isNew)
  }

  async updateStatus(
    id: string,
    status: IndividualOrderStatus,
  ): Promise<IndividualOrder | undefined> {
    const [order] = await this.databaseService.db
      .update(individualOrders)
      .set({ status })
      .where(eq(individualOrders.id, id))
      .returning()

    return order
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.databaseService.db
      .delete(individualOrders)
      .where(eq(individualOrders.id, id))
      .returning({ id: individualOrders.id })

    return deleted.length > 0
  }
}
