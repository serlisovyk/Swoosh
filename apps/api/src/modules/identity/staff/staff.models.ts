import { Field, ID, ObjectType } from '@nestjs/graphql'
import { PageModel } from '@/common/pagination'
import { USER_ROLE } from '@/modules/identity/users'
import type { StaffRole } from './staff.types'

@ObjectType()
export class StaffInvitation {
  @Field(() => ID, { description: 'The UUID of the invitation' })
  id!: string

  @Field({ description: 'The name of the invited person' })
  name!: string

  @Field({ description: 'The email address, in lower case' })
  email!: string

  @Field(() => USER_ROLE, { description: 'The role the account will have' })
  role!: StaffRole

  @Field(() => Date, { description: 'When the person was first invited' })
  createdAt!: Date

  @Field(() => Date, {
    description: 'When the link of the last letter stops working',
  })
  expiresAt!: Date
}

@ObjectType()
export class StaffInvitationsPage extends PageModel {
  @Field(() => [StaffInvitation], {
    description: 'The invitations of this page, the newest first',
  })
  items!: StaffInvitation[]
}
