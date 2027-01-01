import { Injectable, Logger, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { toPageWindow, type Page } from '@/common/pagination'
import { ValidationException } from '@/common/validation'
import type { CsvSeparator } from '@/shared/types'
import { NewsletterRepository } from './newsletter.repository'
import type {
  NewsletterSubscriptionInput,
  NewsletterSubscriptionsInput,
} from './newsletter.input'
import type { NewsletterSubscription } from './newsletter.models'
import { toSubscriptionsCsv } from './newsletter.utils'
import { SUBSCRIPTIONS_CSV_ROWS_MAX } from './newsletter.constants'

@Injectable()
export class NewsletterService {
  private readonly logger = new Logger(NewsletterService.name)

  constructor(private readonly newsletterRepository: NewsletterRepository) {}

  subscribe(input: NewsletterSubscriptionInput): Promise<void> {
    return this.newsletterRepository.insertIfNew(input)
  }

  findPage(
    input: NewsletterSubscriptionsInput,
  ): Promise<Page<NewsletterSubscription>> {
    return this.newsletterRepository.findPage(input, toPageWindow(input))
  }

  async toCsv(separator: CsvSeparator, userId: string): Promise<string> {
    const subscriptions = await this.newsletterRepository.findNewest(
      SUBSCRIPTIONS_CSV_ROWS_MAX + 1,
    )

    if (subscriptions.length > SUBSCRIPTIONS_CSV_ROWS_MAX) {
      throw new ValidationException({ input: FIELD_ERROR_CODE.TOO_LONG })
    }

    const count = subscriptions.length

    this.logger.log('Subscribers were downloaded', { userId, count })

    return toSubscriptionsCsv(subscriptions, separator)
  }

  async delete(id: string): Promise<void> {
    const isDeleted = await this.newsletterRepository.delete(id)

    if (!isDeleted) {
      throw new NotFoundException('Newsletter subscription not found')
    }
  }
}
