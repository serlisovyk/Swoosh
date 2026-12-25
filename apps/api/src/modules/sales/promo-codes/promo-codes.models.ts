import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { PROMO_CODE_PROBLEM, type PromoCodeProblem } from './promo-codes.enums'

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
