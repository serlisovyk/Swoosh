import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, OptionalUser, Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { FIVE_PER_FIVE_MINUTES_LIMIT } from '@/common/throttler'
import { Roles, User, USER_ROLE } from '@/modules/identity/users'
import { toVisitor } from '@/modules/sales/cart'
import type { GraphqlContext } from '@/shared/types'
import { OrderHistoryService } from './order-history.service'
import { OrderStatusService } from './order-status.service'
import { OrdersService } from './orders.service'
import {
  AdminOrdersInput,
  MyOrdersInput,
  OrderInput,
  OrderRequestInput,
  OrderStatusInput,
  OrderTokenInput,
} from './orders.input'
import {
  AdminOrder,
  Order,
  OrderDetails,
  OrderDetailsPage,
  OrdersPage,
} from './orders.models'
import {
  ORDER_BY_REQUEST_LIMIT,
  ORDER_BY_TOKEN_LIMIT,
} from './orders.constants'

@Resolver()
export class OrdersResolver {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly orderHistoryService: OrderHistoryService,
    private readonly orderStatusService: OrderStatusService,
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

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => OrderDetailsPage)
  adminOrders(
    @Args('input') input: AdminOrdersInput,
  ): Promise<Page<OrderDetails>> {
    return this.orderHistoryService.findPage(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => AdminOrder)
  adminOrder(@IdArg() id: string): Promise<AdminOrder> {
    return this.orderHistoryService.findById(id)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => AdminOrder)
  async changeOrderStatus(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input') input: OrderStatusInput,
  ): Promise<AdminOrder> {
    await this.orderStatusService.change(id, input, user.id)

    return this.orderHistoryService.findById(id)
  }

  @Public()
  @Throttle({ default: ORDER_BY_TOKEN_LIMIT })
  @Query(() => OrderDetails)
  orderByToken(@Args('input') input: OrderTokenInput): Promise<OrderDetails> {
    return this.orderHistoryService.findByToken(input)
  }

  @Public()
  @Throttle({ default: ORDER_BY_REQUEST_LIMIT })
  @Query(() => Order)
  orderByRequest(@Args('input') input: OrderRequestInput): Promise<Order> {
    return this.orderHistoryService.findByRequest(input)
  }

  @Public()
  @OptionalUser()
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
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
