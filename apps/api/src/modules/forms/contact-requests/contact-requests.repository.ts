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
import { contactRequests } from './contact-requests.tables'
import type {
  ContactRequestInput,
  ContactRequestsInput,
} from './contact-requests.input'
import type { ContactRequest } from './contact-requests.models'

@Injectable()
export class ContactRequestsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(
    row: ContactRequestInput,
    transaction: Transaction,
  ): Promise<string> {
    const rows = await transaction
      .insert(contactRequests)
      .values(row)
      .returning({ id: contactRequests.id })

    return requireInsertedRow(rows, 'contact request').id
  }

  async findPage(
    { status, search }: ContactRequestsInput,
    { limit, offset }: PageWindow,
  ): Promise<Page<ContactRequest>> {
    const filter = and(
      toStatusFilter(contactRequests.status, status),
      this.toFoundBy(search),
    )

    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(contactRequests)
        .where(filter)
        .orderBy(desc(contactRequests.createdAt), desc(contactRequests.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(contactRequests, filter),
    ])

    return { items, total }
  }

  async findById(id: string): Promise<ContactRequest | undefined> {
    const [request] = await this.databaseService.db
      .select()
      .from(contactRequests)
      .where(eq(contactRequests.id, id))

    return request
  }

  countByDay(period: Period): Promise<DayCount[]> {
    const day = toUtcDay(contactRequests.createdAt)
    const filter = and(
      isInPeriod(contactRequests.createdAt, period),
      toStatusFilter(contactRequests.status),
    )

    return this.databaseService.db
      .select({ day, count: count() })
      .from(contactRequests)
      .where(filter)
      .groupBy(day)
  }

  countByStatus(search?: string | null): Promise<RequestStatusCount[]> {
    return this.databaseService.db
      .select({ status: contactRequests.status, count: count() })
      .from(contactRequests)
      .where(this.toFoundBy(search))
      .groupBy(contactRequests.status)
  }

  countNew(): Promise<number> {
    const isNew = toStatusFilter(contactRequests.status, REQUEST_STATUS.NEW)

    return this.databaseService.db.$count(contactRequests, isNew)
  }

  async lockById(
    id: string,
    transaction: Transaction,
  ): Promise<ContactRequest | undefined> {
    const [request] = await transaction
      .select()
      .from(contactRequests)
      .where(eq(contactRequests.id, id))
      .for('no key update')

    return request
  }

  async saveStatus(
    id: string,
    status: RequestStatus,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .update(contactRequests)
      .set({ status })
      .where(eq(contactRequests.id, id))
  }

  async saveNote(
    id: string,
    note: string | null | undefined,
    transaction: Transaction,
  ): Promise<void> {
    await transaction
      .update(contactRequests)
      .set({ note, noteVersion: sql`${contactRequests.noteVersion} + 1` })
      .where(eq(contactRequests.id, id))
  }

  async delete(
    id: string,
    transaction: Transaction,
  ): Promise<ContactRequest | undefined> {
    const [request] = await transaction
      .delete(contactRequests)
      .where(eq(contactRequests.id, id))
      .returning()

    return request
  }

  private toFoundBy(search?: string | null): SQL | undefined {
    const { name, email } = contactRequests

    return toSearchFilter([name, email], search)
  }
}
