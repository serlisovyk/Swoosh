import { Field, ID, InputType, PickType } from '@nestjs/graphql'
import { IsEnum, IsIn, IsUUID, Matches } from 'class-validator'
import { NAME_MAX_LENGTH } from '@swoosh/shared'
import { PaginationInput } from '@/common/pagination'
import { TextField } from '@/common/validation'
import { ResetPasswordInput } from '@/modules/identity/auth'
import {
  NAME_WITHOUT_LINK_PATTERN,
  NewUserInput,
  USER_ROLE,
  type UserRole,
} from '@/modules/identity/users'
import { STAFF_ROLES } from './staff.constants'
import type { StaffRole } from './staff.types'

@InputType()
export class ChangeUserRoleInput {
  @Field(() => ID, { description: 'The UUID of the user whose role changes' })
  @IsUUID()
  userId!: string

  @Field(() => USER_ROLE, { description: 'The role to give' })
  @IsEnum(USER_ROLE)
  role!: UserRole
}

@InputType()
export class InviteStaffMemberInput extends PickType(NewUserInput, [
  'email',
] as const) {
  @TextField(NAME_MAX_LENGTH, {
    description: 'The name, up to 100 characters, without web addresses',
  })
  @Matches(NAME_WITHOUT_LINK_PATTERN)
  name!: string

  @Field(() => USER_ROLE, { description: 'MANAGER or ADMIN' })
  @IsIn(STAFF_ROLES)
  role!: StaffRole
}

@InputType()
export class AcceptStaffInvitationInput extends ResetPasswordInput {}

@InputType()
export class StaffInvitationsInput extends PaginationInput {}
