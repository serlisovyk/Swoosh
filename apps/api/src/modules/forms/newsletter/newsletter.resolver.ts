import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { FIVE_PER_FIVE_MINUTES_LIMIT } from '@/common/throttler'
import { Roles, USER_ROLE } from '@/modules/identity/users'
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
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean)
  async subscribeToNewsletter(
    @Args('input') input: NewsletterSubscriptionInput,
  ): Promise<boolean> {
    await this.newsletterService.subscribe(input)

    return true
  }

  @Roles(USER_ROLE.ADMIN)
  @Query(() => NewsletterSubscriptionsPage)
  newsletterSubscriptions(
    @Args('input') input: NewsletterSubscriptionsInput,
  ): Promise<Page<NewsletterSubscription>> {
    return this.newsletterService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Boolean)
  async deleteNewsletterSubscription(@IdArg() id: string): Promise<boolean> {
    await this.newsletterService.delete(id)

    return true
  }
}
