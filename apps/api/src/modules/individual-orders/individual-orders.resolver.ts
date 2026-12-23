import { Args, Mutation, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { IndividualOrdersService } from './individual-orders.service'
import { IndividualOrderInput } from './individual-orders.input'
import { CREATE_INDIVIDUAL_ORDER_LIMIT } from './individual-orders.constants'

@Resolver()
export class IndividualOrdersResolver {
  constructor(
    private readonly individualOrdersService: IndividualOrdersService,
  ) {}

  @Public()
  @Captcha()
  @Throttle({ default: CREATE_INDIVIDUAL_ORDER_LIMIT })
  @Mutation(() => Boolean)
  async createIndividualOrder(
    @Args('input') input: IndividualOrderInput,
  ): Promise<boolean> {
    await this.individualOrdersService.create(input)

    return true
  }
}
