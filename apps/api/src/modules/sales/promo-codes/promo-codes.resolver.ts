import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE } from '@/modules/identity/users'
import { PromoCodesService } from './promo-codes.service'
import { PromoCodeInput, PromoCodesInput } from './promo-codes.input'
import { PromoCode, PromoCodesPage } from './promo-codes.models'

@Resolver()
export class PromoCodesResolver {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  @Roles(USER_ROLE.ADMIN)
  @Query(() => PromoCodesPage)
  promoCodes(@Args('input') input: PromoCodesInput): Promise<Page<PromoCode>> {
    return this.promoCodesService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => PromoCode)
  createPromoCode(@Args('input') input: PromoCodeInput): Promise<PromoCode> {
    return this.promoCodesService.create(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => PromoCode)
  updatePromoCode(
    @IdArg() id: string,
    @Args('input') input: PromoCodeInput,
  ): Promise<PromoCode> {
    return this.promoCodesService.update(id, input)
  }
}
