import { Field, Int, ObjectType } from '@nestjs/graphql'

@ObjectType({ isAbstract: true })
export class PageModel {
  @Field(() => Int)
  total!: number
}
