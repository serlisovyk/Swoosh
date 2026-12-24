import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, OptionalUser, Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { toVisitor } from '@/modules/cart'
import { User } from '@/modules/users'
import type { GraphqlContext } from '@/shared/types'
import { OrderHistoryService } from './order-history.service'
import { OrdersService } from './orders.service'
import { MyOrdersInput, OrderInput, OrderTokenInput } from './orders.input'
import { CREATE_ORDER_LIMIT, ORDER_BY_TOKEN_LIMIT } from './orders.constants'
import { Order, OrderDetails, OrdersPage } from './orders.types'

@Resolver()
export class OrdersResolver {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly orderHistoryService: OrderHistoryService,
  ) {}

  @Query(() => OrdersPage)
  myOrders(
    @CurrentUser() user: User,
    @Args('input') input: MyOrdersInput,
  ): Promise<Page<Order>> {
    return this.orderHistoryService.findOwnPage(user, input)
  }

  @Query(() => OrderDetails)
  myOrder(
    @CurrentUser() user: User,
    @IdArg() id: string,
  ): Promise<OrderDetails> {
    return this.orderHistoryService.findOwn(user, id)
  }

  @Public()
  @Throttle({ default: ORDER_BY_TOKEN_LIMIT })
  @Query(() => OrderDetails)
  orderByToken(@Args('input') input: OrderTokenInput): Promise<OrderDetails> {
    return this.orderHistoryService.findByToken(input)
  }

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
