import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { Roles, USER_ROLE, type User } from '@/modules/identity/users'
import { PromoCodesService } from './promo-codes.service'
import { PromoCodeInput, PromoCodesInput } from './promo-codes.input'
import {
  GuestPromoCode,
  GuestPromoCodesPage,
  PromoCode,
  PromoCodesPage,
} from './promo-codes.models'
import { GUEST_PROMO_CODES_LIMIT } from './promo-codes.constants'

@Resolver()
export class PromoCodesResolver {
  constructor(private readonly promoCodesService: PromoCodesService) {}

  @Roles(USER_ROLE.ADMIN)
  @Query(() => PromoCodesPage, {
    description: 'All promo codes, the newest first; for the administrator',
  })
  promoCodes(
    @Args('input', { description: 'The page to read' }) input: PromoCodesInput,
  ): Promise<Page<PromoCode>> {
    return this.promoCodesService.findPage(input)
  }

  @Public()
  @Throttle({ default: GUEST_PROMO_CODES_LIMIT })
  @Query(() => GuestPromoCodesPage, {
    description:
      'All promo codes without the codes themselves, the newest first; open to anyone',
  })
  guestPromoCodes(
    @Args('input', { description: 'The page to read' }) input: PromoCodesInput,
  ): Promise<Page<GuestPromoCode>> {
    return this.promoCodesService.findPageForGuest(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => PromoCode, {
    description: 'Creates a promo code; for the administrator',
  })
  createPromoCode(
    @Args('input', { description: 'The values of the new code' })
    input: PromoCodeInput,
    @CurrentUser() user: User,
  ): Promise<PromoCode> {
    return this.promoCodesService.create(input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => PromoCode, {
    description: 'Replaces the values of a promo code; for the administrator',
  })
  updatePromoCode(
    @IdArg() id: string,
    @Args('input', { description: 'The new values of the code' })
    input: PromoCodeInput,
    @CurrentUser() user: User,
  ): Promise<PromoCode> {
    return this.promoCodesService.update(id, input, user)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => PromoCode, {
    description:
      'Switches a promo code off or on and keeps its other values; for the administrator',
  })
  setPromoCodeActive(
    @IdArg() id: string,
    @Args('isActive', { description: 'False switches the code off' })
    isActive: boolean,
    @CurrentUser() user: User,
  ): Promise<PromoCode> {
    return this.promoCodesService.setActive(id, isActive, user)
  }
}
