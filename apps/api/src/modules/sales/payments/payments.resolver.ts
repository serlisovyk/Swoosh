import { Args, Mutation, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, OptionalUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { AdminOrder, OrderHistoryService } from '@/modules/sales/orders'
import { PaymentsService } from './payments.service'
import { RefundsService } from './refunds.service'
import { PayOrderInput, RefundOrderInput } from './payments.input'
import { PaymentLink } from './payments.models'
import { PAY_ORDER_LIMIT } from './payments.constants'

@Resolver()
export class PaymentsResolver {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly refundsService: RefundsService,
    private readonly orderHistoryService: OrderHistoryService,
  ) {}

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => AdminOrder, {
    description:
      'Returns the money of an order paid online and cancels it if still in processing; for the administrator',
  })
  async refundOrder(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', {
      nullable: true,
      description: 'Why the order is canceled; may be left out',
    })
    input?: RefundOrderInput,
  ): Promise<AdminOrder> {
    await this.refundsService.refundOrder(id, user.id, input?.reason)

    return this.orderHistoryService.findById(id)
  }

  @Public()
  @OptionalUser()
  @Throttle({ default: PAY_ORDER_LIMIT })
  @Mutation(() => PaymentLink, {
    description:
      'A link to pay an unpaid online order; open to anyone who proves to know the order',
  })
  payOrder(
    @CurrentUser() user: User | undefined,
    @Args('input', { description: 'Which order to pay' }) input: PayOrderInput,
  ): Promise<PaymentLink> {
    return this.paymentsService.createLink(input, user)
  }
}
