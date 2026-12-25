import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import type { addresses, users } from './users.tables'
import { USER_ROLE } from './users.constants'

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]

registerEnumType(USER_ROLE, { name: 'UserRole' })

export type NewUserRow = typeof users.$inferInsert

export type NewAddressRow = typeof addresses.$inferInsert

export interface NewAccount {
  email: string
  passwordHash: string
  name: string
  phone: string
  address?: Partial<Omit<NewAddressRow, 'userId'>>
}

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

export interface UserWithPasswordHash extends User {
  passwordHash: string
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
