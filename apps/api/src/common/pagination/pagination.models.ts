import { Field, Int, ObjectType } from '@nestjs/graphql'

@ObjectType({ isAbstract: true })
export class PageModel {
  @Field(() => Int, { description: 'How many items all pages hold' })
  total!: number
}
