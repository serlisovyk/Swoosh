import { Field, ID, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { USER_ROLE } from './users.constants'
import type { UserRole } from './users.types'

@ObjectType()
export class User {
  @Field(() => ID)
  id!: string

  @Field()
  email!: string

  @Field(() => String, { nullable: true })
  name!: string | null

  @Field(() => String, { nullable: true })
  phone!: string | null

  @Field(() => USER_ROLE)
  role!: UserRole

  @Field(() => Date, { nullable: true })
  emailConfirmedAt!: Date | null

  @Field()
  createdAt!: Date
}

@ObjectType()
export class UsersPage extends PageModel {
  @Field(() => [User])
  items!: User[]
}

@ObjectType()
export class Address {
  @Field(() => String, { nullable: true })
  company!: string | null

  @Field(() => String, { nullable: true })
  region!: string | null

  @Field(() => String, { nullable: true })
  city!: string | null

  @Field(() => String, { nullable: true })
  street!: string | null

  @Field(() => String, { nullable: true })
  house!: string | null

  @Field(() => String, { nullable: true })
  postalCode!: string | null
}
