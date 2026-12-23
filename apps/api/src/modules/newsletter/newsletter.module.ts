import { Module } from '@nestjs/common'
import { NewsletterResolver } from './newsletter.resolver'
import { NewsletterService } from './newsletter.service'
import { NewsletterRepository } from './newsletter.repository'

@Module({
  providers: [NewsletterResolver, NewsletterService, NewsletterRepository],
})
export class NewsletterModule {}
