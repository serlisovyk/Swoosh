import { Field, ID, InputType } from '@nestjs/graphql'
import { IsEnum, IsUUID } from 'class-validator'
import { USER_ROLE, type UserRole } from '@/modules/identity/users'

@InputType()
export class ChangeUserRoleInput {
  @Field(() => ID, { description: 'The UUID of the user whose role changes' })
  @IsUUID()
  userId!: string

  @Field(() => USER_ROLE, { description: 'The role to give' })
  @IsEnum(USER_ROLE)
  role!: UserRole
}
