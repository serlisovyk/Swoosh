import { Injectable } from '@nestjs/common'
import { and, count, desc, eq, sql, type SQL } from 'drizzle-orm'
import {
  DatabaseService,
  requireInsertedRow,
  type Transaction,
} from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import {
  REQUEST_STATUS,
  toSearchFilter,
  toStatusFilter,
  type RequestStatus,
  type RequestStatusCount,
} from '@/modules/forms/requests'
import type { DayCount, Period } from '@/shared/types'
import { isInPeriod, toUtcDay } from '@/shared/utils'
import { individualOrders } from './individual-orders.tables'
import type {
  IndividualOrderInput,
  IndividualOrdersInput,
} from './individual-orders.input'
import type { IndividualOrder } from './individual-orders.models'

@Injectable()
export class IndividualOrdersRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(
    row: IndividualOrderInput,
    transaction: Transaction,
  ): Promise<string> {
    const rows = await transaction
      .insert(individualOrders)
      .values(row)
      .returning({ id: individualOrders.id })

    return requireInsertedRow(rows, 'individual order').id
  }

  async findPage(
    { status, search }: IndividualOrdersInput,
    { limit, offset }: PageWindow,
  ): Promise<Page<IndividualOrder>> {
    const filter = and(
      toStatusFilter(individualOrders.status, status),
      this.toFoundBy(search),
    )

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

  async findById(id: string): Promise<IndividualOrder | undefined> {
    const [request] = await this.databaseService.db
      .select()
      .from(individualOrders)
      .where(eq(individualOrders.id, id))

    return request
  }

  countByDay(period: Period): Promise<DayCount[]> {
    const day = toUtcDay(individualOrders.createdAt)
    const filter = and(
      isInPeriod(individualOrders.createdAt, period),
      toStatusFilter(individualOrders.status),
    )

    return this.databaseService.db
      .select({ day, count: count() })
      .from(individualOrders)
      .where(filter)
      .groupBy(day)
  }

  countByStatus(search?: string | null): Promise<RequestStatusCount[]> {
    return this.databaseService.db
      .select({ status: individualOrders.status, count: count() })
      .from(individualOrders)
      .where(this.toFoundBy(search))
      .groupBy(individualOrders.status)
  }

  countNew(): Promise<number> {
    const isNew = toStatusFilter(individualOrders.status, REQUEST_STATUS.NEW)

    return this.databaseService.db.$count(individualOrders, isNew)
  }

  async lockById(
    id: string,
    transaction: Transaction,
  ): Promise<IndividualOrder | undefined> {
    const [request] = await transaction
      .select()
      .from(individualOrders)
      .where(eq(individualOrders.id, id))
      .for('no key update')

    return request
  }

  async saveStatus(
    id: string,
    status: RequestStatus,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .update(individualOrders)
      .set({ status })
      .where(eq(individualOrders.id, id))
  }

  async saveNote(
    id: string,
    note: string | null | undefined,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .update(individualOrders)
      .set({ note, noteVersion: sql`${individualOrders.noteVersion} + 1` })
      .where(eq(individualOrders.id, id))
  }

  async delete(
    id: string,
    transaction: Transaction,
  ): Promise<IndividualOrder | undefined> {
    const [request] = await transaction
      .delete(individualOrders)
      .where(eq(individualOrders.id, id))
      .returning()

    return request
  }

  private toFoundBy(search?: string | null): SQL | undefined {
    const { name, email, phone } = individualOrders

    return toSearchFilter([name, email, phone], search)
  }
}
