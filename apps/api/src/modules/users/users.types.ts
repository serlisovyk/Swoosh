import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql'
import type { users } from './users.tables'
import { USER_ROLE } from './users.constants'

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]

registerEnumType(USER_ROLE, { name: 'UserRole' })

export type NewUserRow = typeof users.$inferInsert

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

  @Field()
  createdAt!: Date
}

export interface UserWithPasswordHash extends User {
  passwordHash: string
}
