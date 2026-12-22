import { Field, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class ShopInfo {
  @Field()
  name!: string
}
