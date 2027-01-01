import { Injectable } from '@nestjs/common'
import { desc, eq, type SQL } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { toSearchFilter } from '@/modules/forms/requests'
import { newsletterSubscriptions } from './newsletter.tables'
import type {
  NewsletterSubscriptionInput,
  NewsletterSubscriptionsInput,
} from './newsletter.input'
import type { NewsletterSubscription } from './newsletter.models'

@Injectable()
export class NewsletterRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insertIfNew(row: NewsletterSubscriptionInput): Promise<void> {
    await this.databaseService.db
      .insert(newsletterSubscriptions)
      .values(row)
      .onConflictDoNothing()
  }

  async findPage(
    { search }: NewsletterSubscriptionsInput,
    { limit, offset }: PageWindow,
  ): Promise<Page<NewsletterSubscription>> {
    const filter = toSearchFilter([newsletterSubscriptions.email], search)

    const [items, total] = await Promise.all([
      this.selectNewestFirst(filter).limit(limit).offset(offset),
      this.databaseService.db.$count(newsletterSubscriptions, filter),
    ])

    return { items, total }
  }

  findNewest(limit: number): Promise<NewsletterSubscription[]> {
    return this.selectNewestFirst().limit(limit)
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.databaseService.db
      .delete(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.id, id))
      .returning({ id: newsletterSubscriptions.id })

    return deleted.length > 0
  }

  private selectNewestFirst(filter?: SQL) {
    return this.databaseService.db
      .select()
      .from(newsletterSubscriptions)
      .where(filter)
      .orderBy(
        desc(newsletterSubscriptions.createdAt),
        desc(newsletterSubscriptions.id),
      )
  }
}
