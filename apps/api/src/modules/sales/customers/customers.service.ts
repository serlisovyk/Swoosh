import { Injectable, NotFoundException } from '@nestjs/common'
import type { Page } from '@/common/pagination'
import { UsersService, type User } from '@/modules/identity/users'
import { OrderHistoryService, type Order } from '@/modules/sales/orders'
import type { CustomerOrdersInput } from './customers.input'
import type { Customer } from './customers.models'

@Injectable()
export class CustomersService {
  constructor(
    private readonly usersService: UsersService,
    private readonly orderHistoryService: OrderHistoryService,
  ) {}

  async findOne(id: string): Promise<Customer> {
    const user = await this.findAccount(id)

    const summary = await this.orderHistoryService.summarizeOwn(user)

    return Object.assign(user, summary)
  }

  async findOrdersPage(
    id: string,
    input: CustomerOrdersInput,
  ): Promise<Page<Order>> {
    const user = await this.findAccount(id)

    return this.orderHistoryService.findOwnPage(user, input)
  }

  private async findAccount(id: string): Promise<User> {
    const user = await this.usersService.findById(id)

    if (!user) throw new NotFoundException('Account not found')

    return user
  }
}
