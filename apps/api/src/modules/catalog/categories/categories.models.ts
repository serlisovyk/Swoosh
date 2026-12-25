import { Field, ID, Int, ObjectType } from '@nestjs/graphql'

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
