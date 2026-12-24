import { Field, ID, Int, ObjectType } from '@nestjs/graphql'
import type { categories } from './categories.tables'

export type NewCategoryRow = typeof categories.$inferInsert

@ObjectType()
export class Category {
  @Field(() => ID)
  id!: string

  @Field()
  name!: string

  @Field()
  slug!: string

  @Field(() => Int)
  position!: number
}
