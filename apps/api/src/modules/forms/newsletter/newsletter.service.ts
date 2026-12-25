import { Injectable, NotFoundException } from '@nestjs/common'
import { toPageWindow, type Page } from '@/common/pagination'
import { NewsletterRepository } from './newsletter.repository'
import type {
  NewsletterSubscriptionInput,
  NewsletterSubscriptionsInput,
} from './newsletter.input'
import type { NewsletterSubscription } from './newsletter.models'
import { SUBSCRIPTION_NOT_FOUND_MESSAGE } from './newsletter.constants'

@Injectable()
export class NewsletterService {
  constructor(private readonly newsletterRepository: NewsletterRepository) {}

  subscribe(input: NewsletterSubscriptionInput): Promise<void> {
    return this.newsletterRepository.insertIfNew(input)
  }

  findPage(
    input: NewsletterSubscriptionsInput,
  ): Promise<Page<NewsletterSubscription>> {
    return this.newsletterRepository.findPage(toPageWindow(input))
  }

  async delete(id: string): Promise<void> {
    const isDeleted = await this.newsletterRepository.delete(id)

    if (!isDeleted) {
      throw new NotFoundException(SUBSCRIPTION_NOT_FOUND_MESSAGE)
    }
  }
}
