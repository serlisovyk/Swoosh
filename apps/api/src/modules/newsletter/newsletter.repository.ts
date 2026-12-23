import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { newsletterSubscriptions } from './newsletter.tables'
import type { NewsletterSubscriptionInput } from './newsletter.input'

@Injectable()
export class NewsletterRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insertIfNew(row: NewsletterSubscriptionInput): Promise<void> {
    await this.databaseService.db
      .insert(newsletterSubscriptions)
      .values(row)
      .onConflictDoNothing()
  }
}
