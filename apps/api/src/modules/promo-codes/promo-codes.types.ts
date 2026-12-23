import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import { createPageType } from '@/common/pagination'
import type { promoCodes } from './promo-codes.tables'

export type PromoCodeRow = typeof promoCodes.$inferSelect

export type NewPromoCodeRow = typeof promoCodes.$inferInsert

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
export class PromoCodesPage extends createPageType(PromoCode) {}
