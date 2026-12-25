import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { FIVE_PER_FIVE_MINUTES_LIMIT } from '@/common/throttler'
import { Roles, USER_ROLE } from '@/modules/identity/users'
import { IndividualOrdersService } from './individual-orders.service'
import {
  IndividualOrderInput,
  IndividualOrderStatusInput,
  IndividualOrdersInput,
} from './individual-orders.input'
import {
  IndividualOrder,
  IndividualOrdersPage,
} from './individual-orders.models'

@Resolver()
export class IndividualOrdersResolver {
  constructor(
    private readonly individualOrdersService: IndividualOrdersService,
  ) {}

  @Public()
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean)
  async createIndividualOrder(
    @Args('input') input: IndividualOrderInput,
  ): Promise<boolean> {
    await this.individualOrdersService.create(input)

    return true
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Query(() => IndividualOrdersPage)
  individualOrders(
    @Args('input') input: IndividualOrdersInput,
  ): Promise<Page<IndividualOrder>> {
    return this.individualOrdersService.findPage(input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => IndividualOrder)
  changeIndividualOrderStatus(
    @IdArg() id: string,
    @Args('input') input: IndividualOrderStatusInput,
  ): Promise<IndividualOrder> {
    return this.individualOrdersService.changeStatus(id, input)
  }

  @Roles(USER_ROLE.MANAGER, USER_ROLE.ADMIN)
  @Mutation(() => Boolean)
  async deleteIndividualOrder(@IdArg() id: string): Promise<boolean> {
    await this.individualOrdersService.delete(id)

    return true
  }
}
