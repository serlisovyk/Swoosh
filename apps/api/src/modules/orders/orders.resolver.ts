import { Args, Context, Mutation, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, OptionalUser, Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { toVisitor } from '@/modules/cart'
import { User } from '@/modules/users'
import type { GraphqlContext } from '@/shared/types'
import { OrdersService } from './orders.service'
import { OrderInput } from './orders.input'
import { CREATE_ORDER_LIMIT } from './orders.constants'
import { Order } from './orders.types'

@Resolver()
export class OrdersResolver {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @OptionalUser()
  @Captcha()
  @Throttle({ default: CREATE_ORDER_LIMIT })
  @Mutation(() => Order)
  createOrder(
    @CurrentUser() user: User | undefined,
    @Args('input') input: OrderInput,
    @Context() { req }: GraphqlContext,
  ): Promise<Order> {
    const visitor = toVisitor(user?.id, req.headers.cookie)

    return this.ordersService.create(visitor, input)
  }
}
