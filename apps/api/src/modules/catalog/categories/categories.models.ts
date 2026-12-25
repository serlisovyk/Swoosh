import { Field, ID, Int, ObjectType } from '@nestjs/graphql'

@ObjectType()
export class Category {
  @Field(() => ID, { description: 'The UUID of the category' })
  id!: string

  @Field({
    description: 'The name of the category, unique in any case of letters',
  })
  name!: string

  @Field({
    description:
      'The part of the address that names the category, unique: small Latin letters, digits and single hyphens',
  })
  slug!: string

  @Field(() => Int, {
    description: 'The place in the list of categories: the lower, the earlier',
  })
  position!: number
}
