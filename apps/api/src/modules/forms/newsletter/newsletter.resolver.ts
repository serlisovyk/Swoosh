import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, Public } from '@/common/access'
import { IdArg, SeparatorArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import {
  FIVE_PER_FIVE_MINUTES_LIMIT,
  FIVE_PER_MINUTE_LIMIT,
} from '@/common/throttler'
import { Roles, User, USER_ROLE } from '@/modules/identity/users'
import type { CsvSeparator } from '@/shared/types'
import { NewsletterService } from './newsletter.service'
import {
  NewsletterSubscriptionInput,
  NewsletterSubscriptionsInput,
} from './newsletter.input'
import {
  NewsletterSubscription,
  NewsletterSubscriptionsPage,
} from './newsletter.models'

@Resolver()
export class NewsletterResolver {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Public()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Keeps an email for the newsletter, once however often it is sent; open to anyone',
  })
  async subscribeToNewsletter(
    @Args('input', { description: 'The email to subscribe' })
    input: NewsletterSubscriptionInput,
  ): Promise<boolean> {
    await this.newsletterService.subscribe(input)

    return true
  }

  @Roles(USER_ROLE.ADMIN)
  @Query(() => NewsletterSubscriptionsPage, {
    description:
      'The subscribed addresses, the newest first; for administrators',
  })
  newsletterSubscriptions(
    @Args('input', { description: 'The page to read and what to look for' })
    input: NewsletterSubscriptionsInput,
  ): Promise<Page<NewsletterSubscription>> {
    return this.newsletterService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Throttle({ default: FIVE_PER_MINUTE_LIMIT })
  @Query(() => String, {
    description:
      'The text of a CSV file with every subscribed address and when it was left, in UTC, the newest first; more than 100000 addresses are refused as input: TOO_LONG; for administrators',
  })
  newsletterSubscriptionsCsv(
    @CurrentUser() { id: userId }: User,
    @SeparatorArg() separator: CsvSeparator,
  ): Promise<string> {
    return this.newsletterService.toCsv(separator, userId)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Boolean, {
    description: 'Removes a subscription; for administrators',
  })
  async deleteNewsletterSubscription(
    @IdArg() id: string,
    @CurrentUser() author: User,
  ): Promise<boolean> {
    await this.newsletterService.delete(id, author)

    return true
  }
}
