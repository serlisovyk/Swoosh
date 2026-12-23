import { Args, Mutation, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { NewsletterService } from './newsletter.service'
import { NewsletterSubscriptionInput } from './newsletter.input'
import { SUBSCRIBE_LIMIT } from './newsletter.constants'

@Resolver()
export class NewsletterResolver {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Public()
  @Captcha()
  @Throttle({ default: SUBSCRIBE_LIMIT })
  @Mutation(() => Boolean)
  async subscribeToNewsletter(
    @Args('input') input: NewsletterSubscriptionInput,
  ): Promise<boolean> {
    await this.newsletterService.subscribe(input)

    return true
  }
}
