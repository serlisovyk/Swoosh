import { Field, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class PaymentLink {
  @Field()
  url!: string
}
