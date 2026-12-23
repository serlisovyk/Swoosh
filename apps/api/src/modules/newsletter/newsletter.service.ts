import { Injectable } from '@nestjs/common'
import { NewsletterRepository } from './newsletter.repository'
import type { NewsletterSubscriptionInput } from './newsletter.input'

@Injectable()
export class NewsletterService {
  constructor(private readonly newsletterRepository: NewsletterRepository) {}

  subscribe(input: NewsletterSubscriptionInput): Promise<void> {
    return this.newsletterRepository.insertIfNew(input)
  }
}
