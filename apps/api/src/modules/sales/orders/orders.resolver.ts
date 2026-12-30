import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, OptionalUser, Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { IdArg, SeparatorArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import {
  FIVE_PER_FIVE_MINUTES_LIMIT,
  FIVE_PER_MINUTE_LIMIT,
} from '@/common/throttler'
import { Roles, User, USER_ROLE } from '@/modules/identity/users'
import { toVisitor } from '@/modules/sales/cart'
import type { CsvSeparator, GraphqlContext } from '@/shared/types'
import { OrderHistoryService } from './order-history.service'
import { OrderNoteService } from './order-note.service'
import { OrderStatusService } from './order-status.service'
import { OrdersService } from './orders.service'
import {
  AdminOrdersCsvInput,
  AdminOrdersInput,
  GuestOrdersInput,
  MyOrdersInput,
  OrderInput,
  OrderNoteInput,
  OrderRequestInput,
  OrderStatusInput,
  OrderTokenInput,
} from './orders.input'
import {
  AdminOrder,
  GuestOrder,
  GuestOrdersPage,
  Order,
  OrderDetails,
  OrderDetailsPage,
  OrdersPage,
} from './orders.models'
import {
  GUEST_ORDERS_LIMIT,
  ORDER_BY_REQUEST_LIMIT,
  ORDER_BY_TOKEN_LIMIT,
} from './orders.constants'
import { OrderCsvService } from './csv'

@Resolver()
export class OrdersResolver {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly orderHistoryService: OrderHistoryService,
    private readonly orderStatusService: OrderStatusService,
    private readonly orderNoteService: OrderNoteService,
    private readonly orderCsvService: OrderCsvService,
  ) {}

  @Query(() => OrdersPage, {
    description:
      'The orders of the signed-in user, the newest first; with a confirmed email also the guest orders of it',
  })
  myOrders(
    @CurrentUser() user: User,
    @Args('input', { description: 'The page to read' }) input: MyOrdersInput,
  ): Promise<Page<Order>> {
    return this.orderHistoryService.findOwnPage(user, input)
  }

  @Query(() => OrderDetails, { description: 'One order of the signed-in user' })
  myOrder(
    @CurrentUser() user: User,
    @IdArg() id: string,
  ): Promise<OrderDetails> {
    return this.orderHistoryService.findOwn(user, id)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => OrderDetailsPage, {
    description:
      'All orders, the newest first unless sorted; for the manager and the administrator',
  })
  adminOrders(
    @Args('input', { description: 'The page to read and what to look for' })
    input: AdminOrdersInput,
  ): Promise<OrderDetailsPage> {
    return this.orderHistoryService.findPage(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Throttle({ default: FIVE_PER_MINUTE_LIMIT })
  @Query(() => String, {
    description:
      'The text of a CSV file with every order of adminOrders under the same search, filters and order, one row per order; more than 10000 orders are refused as input: TOO_LONG; for the manager and the administrator',
  })
  adminOrdersCsv(
    @CurrentUser() { id: userId }: User,
    @Args('input', { description: 'What to look for, and in what order' })
    input: AdminOrdersCsvInput,
    @SeparatorArg() separator: CsvSeparator,
  ): Promise<string> {
    return this.orderCsvService.toCsv(input, separator, userId)
  }

  @Public()
  @Throttle({ default: GUEST_ORDERS_LIMIT })
  @Query(() => GuestOrdersPage, {
    description:
      'All orders without the data of buyers, the newest first unless sorted; open to anyone',
  })
  guestOrders(
    @Args('input', { description: 'The page to read and what to look for' })
    input: GuestOrdersInput,
  ): Promise<GuestOrdersPage> {
    return this.orderHistoryService.findPageForGuest(input)
  }

  @Public()
  @Throttle({ default: GUEST_ORDERS_LIMIT })
  @Query(() => GuestOrder, {
    description: 'One order without the data of the buyer; open to anyone',
  })
  guestOrder(@IdArg() id: string): Promise<GuestOrder> {
    return this.orderHistoryService.findForGuest(id)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => AdminOrder, {
    description: 'One order of anyone; for the manager and the administrator',
  })
  adminOrder(@IdArg() id: string): Promise<AdminOrder> {
    return this.orderHistoryService.findById(id)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => AdminOrder, {
    description:
      'Sends, completes or cancels an order that is not finished; for the manager and the administrator',
  })
  async changeOrderStatus(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The new status' }) input: OrderStatusInput,
  ): Promise<AdminOrder> {
    await this.orderStatusService.change(id, input, user)

    return this.orderHistoryService.findById(id)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => AdminOrder, {
    description:
      'Saves, changes or removes the note of the staff on an order; for the manager and the administrator',
  })
  async changeOrderNote(
    @CurrentUser() user: User,
    @IdArg() id: string,
    @Args('input', { description: 'The note and the version that was read' })
    input: OrderNoteInput,
  ): Promise<AdminOrder> {
    await this.orderNoteService.change(id, input, user)

    return this.orderHistoryService.findById(id)
  }

  @Public()
  @Throttle({ default: ORDER_BY_TOKEN_LIMIT })
  @Query(() => OrderDetails, {
    description:
      'The order of a secret link from a letter; open to anyone who has it',
  })
  orderByToken(
    @Args('input', { description: 'The token of the link' })
    input: OrderTokenInput,
  ): Promise<OrderDetails> {
    return this.orderHistoryService.findByToken(input)
  }

  @Public()
  @Throttle({ default: ORDER_BY_REQUEST_LIMIT })
  @Query(() => Order, {
    description:
      'The order placed with a requestId, without the data of the recipient; open to anyone',
  })
  orderByRequest(
    @Args('input', { description: 'The requestId of the order' })
    input: OrderRequestInput,
  ): Promise<Order> {
    return this.orderHistoryService.findByRequest(input)
  }

  @Public()
  @OptionalUser()
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Order, {
    description: 'Places an order of the cart and empties it; open to guests',
  })
  createOrder(
    @CurrentUser() user: User | undefined,
    @Args('input', {
      description: 'The recipient, the delivery and the payment',
    })
    input: OrderInput,
    @Context() { req }: GraphqlContext,
  ): Promise<Order> {
    const visitor = toVisitor(user?.id, req.headers.cookie)

    return this.ordersService.create(visitor, input)
  }
}
