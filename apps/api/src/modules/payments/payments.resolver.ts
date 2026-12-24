import { Args, Mutation, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, OptionalUser, Public } from '@/common/access'
import type { User } from '@/modules/users'
import { PaymentsService } from './payments.service'
import { PayOrderInput } from './payments.input'
import { PAY_ORDER_LIMIT } from './payments.constants'
import { PaymentLink } from './payments.types'

@Resolver()
export class PaymentsResolver {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Public()
  @OptionalUser()
  @Throttle({ default: PAY_ORDER_LIMIT })
  @Mutation(() => PaymentLink)
  payOrder(
    @CurrentUser() user: User | undefined,
    @Args('input') input: PayOrderInput,
  ): Promise<PaymentLink> {
    return this.paymentsService.createLink(input, user)
  }
}
