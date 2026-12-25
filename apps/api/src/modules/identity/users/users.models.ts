import { Field, ID, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { USER_ROLE, type UserRole } from './users.enums'

@ObjectType()
export class User {
  @Field(() => ID, { description: 'The UUID of the user' })
  id!: string

  @Field({ description: 'The email address, in lower case' })
  email!: string

  @Field(() => String, {
    nullable: true,
    description: 'The name; null when none was given',
  })
  name!: string | null

  @Field(() => String, {
    nullable: true,
    description: 'The phone number, digits only; null when none was given',
  })
  phone!: string | null

  @Field(() => USER_ROLE, { description: 'What the user may do' })
  role!: UserRole

  @Field(() => Date, {
    nullable: true,
    description: 'When the current email was confirmed; null until then',
  })
  emailConfirmedAt!: Date | null

  @Field({ description: 'When the account was created' })
  createdAt!: Date
}

@ObjectType()
export class UsersPage extends PageModel {
  @Field(() => [User], {
    description: 'The users of this page, the newest first',
  })
  items!: User[]
}

@ObjectType()
export class Address {
  @Field(() => String, {
    nullable: true,
    description: 'The name of the company; null when not given',
  })
  company!: string | null

  @Field(() => String, {
    nullable: true,
    description: 'The region; null when not given',
  })
  region!: string | null

  @Field(() => String, {
    nullable: true,
    description: 'The city; null when not given',
  })
  city!: string | null

  @Field(() => String, {
    nullable: true,
    description: 'The street; null when not given',
  })
  street!: string | null

  @Field(() => String, {
    nullable: true,
    description: 'The number of the house; null when not given',
  })
  house!: string | null

  @Field(() => String, {
    nullable: true,
    description: 'The postal code; null when not given',
  })
  postalCode!: string | null
}
