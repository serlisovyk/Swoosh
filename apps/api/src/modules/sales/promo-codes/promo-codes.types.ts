import {
  Field,
  Float,
  ID,
  Int,
  ObjectType,
  registerEnumType,
} from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import type { promoCodes } from './promo-codes.tables'
import { PROMO_CODE_PROBLEM } from './promo-codes.constants'

export type PromoCodeRow = typeof promoCodes.$inferSelect

export type NewPromoCodeRow = typeof promoCodes.$inferInsert

export type PromoCodeProblem =
  (typeof PROMO_CODE_PROBLEM)[keyof typeof PROMO_CODE_PROBLEM]

registerEnumType(PROMO_CODE_PROBLEM, { name: 'PromoCodeProblem' })

@ObjectType()
export class PromoCode {
  @Field(() => ID)
  id!: string

  @Field()
  code!: string

  @Field(() => Int, { nullable: true })
  percent!: number | null

  @Field(() => Int, { nullable: true })
  amount!: number | null

  @Field(() => Date, { nullable: true })
  expiresAt!: Date | null

  @Field(() => Int, { nullable: true })
  minimumSum!: number | null

  @Field(() => Int, { nullable: true })
  maxUses!: number | null

  @Field(() => Int)
  uses!: number

  @Field()
  isActive!: boolean
}

@ObjectType()
export class PromoCodesPage extends PageModel {
  @Field(() => [PromoCode])
  items!: PromoCode[]
}

@ObjectType()
export class AppliedPromoCode {
  @Field()
  code!: string

  @Field(() => Float)
  discount!: number

  @Field(() => PROMO_CODE_PROBLEM, { nullable: true })
  problem!: PromoCodeProblem | null
}
