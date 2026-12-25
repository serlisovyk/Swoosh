import { Field, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class PaymentLink {
  @Field({ description: 'The page of Stripe where the order is paid' })
  url!: string
}
