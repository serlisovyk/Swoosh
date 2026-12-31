import { Field, Float, ID, Int, ObjectType, OmitType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { PROMO_CODE_PROBLEM, type PromoCodeProblem } from './promo-codes.enums'

@ObjectType()
export class PromoCode {
  @Field(() => ID, { description: 'The UUID of the promo code' })
  id!: string

  @Field({ description: 'What the buyer types, in upper case' })
  code!: string

  @Field(() => Int, {
    nullable: true,
    description:
      'The percent taken off the items at full price; null when the code takes an amount',
  })
  percent!: number | null

  @Field(() => Int, {
    nullable: true,
    description:
      'The whole cents taken off; null when the code takes a percent',
  })
  amount!: number | null

  @Field(() => Date, {
    nullable: true,
    description:
      'From this moment the code takes nothing; null when it does not expire',
  })
  expiresAt!: Date | null

  @Field(() => Int, {
    nullable: true,
    description:
      'The least sum of the items at full price, in whole cents; null when any sum fits',
  })
  minimumSum!: number | null

  @Field(() => Int, {
    nullable: true,
    description:
      'How many orders may spend the code; null when there is no limit',
  })
  maxUses!: number | null

  @Field(() => Int, {
    description:
      'How many orders have spent the code; a cancelled order gives its use back',
  })
  uses!: number

  @Field({ description: 'False when the code is switched off' })
  isActive!: boolean
}

@ObjectType()
export class PromoCodesPage extends PageModel {
  @Field(() => [PromoCode], { description: 'The promo codes of this page' })
  items!: PromoCode[]
}

@ObjectType()
export class GuestPromoCode extends OmitType(PromoCode, ['code'] as const) {}

@ObjectType()
export class GuestPromoCodesPage extends PageModel {
  @Field(() => [GuestPromoCode], {
    description: 'The promo codes of this page, the newest first',
  })
  items!: GuestPromoCode[]
}

@ObjectType()
export class AppliedPromoCode {
  @Field({ description: 'The code of the promo code' })
  code!: string

  @Field(() => Float, {
    description:
      'What the code takes off, in whole cents; 0 when it has a problem',
  })
  discount!: number

  @Field(() => PROMO_CODE_PROBLEM, {
    nullable: true,
    description: 'Why the code takes nothing off; null when it works',
  })
  problem!: PromoCodeProblem | null
}
