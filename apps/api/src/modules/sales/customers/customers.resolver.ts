import { Args, Query, Resolver } from '@nestjs/graphql'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE } from '@/modules/identity/users'
import { OrdersPage, type Order } from '@/modules/sales/orders'
import { CustomersService } from './customers.service'
import { CustomerOrdersInput } from './customers.input'
import { Customer } from './customers.models'

@Resolver()
export class CustomersResolver {
  constructor(private readonly customersService: CustomersService) {}

  @Roles(USER_ROLE.ADMIN)
  @Query(() => Customer, {
    description:
      'One account with the numbers of its orders; for administrators',
  })
  customer(@IdArg() id: string): Promise<Customer> {
    return this.customersService.findOne(id)
  }

  @Roles(USER_ROLE.ADMIN)
  @Query(() => OrdersPage, {
    description:
      'The orders of one account, the newest first; with a confirmed email also the guest orders of it; for administrators',
  })
  customerOrders(
    @IdArg() id: string,
    @Args('input', { description: 'The page to read' })
    input: CustomerOrdersInput,
  ): Promise<Page<Order>> {
    return this.customersService.findOrdersPage(id, input)
  }
}
