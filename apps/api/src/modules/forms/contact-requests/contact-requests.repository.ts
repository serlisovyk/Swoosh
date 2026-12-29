import { Injectable } from '@nestjs/common'
import { desc, eq } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import type { RequestStatus } from '@/modules/forms/requests'
import { contactRequests } from './contact-requests.tables'
import type { ContactRequestInput } from './contact-requests.input'
import type { ContactRequest } from './contact-requests.models'

@Injectable()
export class ContactRequestsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(
    row: ContactRequestInput,
    transaction: Transaction,
  ): Promise<void> {
    await transaction.insert(contactRequests).values(row)
  }

  async findPage(
    status: RequestStatus | null | undefined,
    { limit, offset }: PageWindow,
  ): Promise<Page<ContactRequest>> {
    const filter = status ? eq(contactRequests.status, status) : undefined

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

  async updateStatus(
    id: string,
    status: RequestStatus,
  ): Promise<ContactRequest | undefined> {
    const [request] = await this.databaseService.db
      .update(contactRequests)
      .set({ status })
      .where(eq(contactRequests.id, id))
      .returning()

    return request
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.databaseService.db
      .delete(contactRequests)
      .where(eq(contactRequests.id, id))
      .returning({ id: contactRequests.id })

    return deleted.length > 0
  }
}
