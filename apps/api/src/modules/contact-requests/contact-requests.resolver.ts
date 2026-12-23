import { Args, Mutation, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { ContactRequestsService } from './contact-requests.service'
import { ContactRequestInput } from './contact-requests.input'
import { CREATE_CONTACT_REQUEST_LIMIT } from './contact-requests.constants'

@Resolver()
export class ContactRequestsResolver {
  constructor(
    private readonly contactRequestsService: ContactRequestsService,
  ) {}

  @Public()
  @Captcha()
  @Throttle({ default: CREATE_CONTACT_REQUEST_LIMIT })
  @Mutation(() => Boolean)
  async createContactRequest(
    @Args('input') input: ContactRequestInput,
  ): Promise<boolean> {
    await this.contactRequestsService.create(input)

    return true
  }
}
