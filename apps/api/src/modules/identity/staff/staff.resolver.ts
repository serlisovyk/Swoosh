import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, Public } from '@/common/access'
import { IdArg } from '@/common/graphql'
import type { Page } from '@/common/pagination'
import { FIVE_PER_FIVE_MINUTES_LIMIT } from '@/common/throttler'
import { Roles, USER_ROLE, User } from '@/modules/identity/users'
import { StaffInvitationsService } from './staff-invitations.service'
import { StaffService } from './staff.service'
import {
  AcceptStaffInvitationInput,
  ChangeUserRoleInput,
  InviteStaffMemberInput,
  StaffInvitationsInput,
} from './staff.input'
import { StaffInvitation, StaffInvitationsPage } from './staff.models'

@Resolver()
export class StaffResolver {
  constructor(
    private readonly staffService: StaffService,
    private readonly staffInvitationsService: StaffInvitationsService,
  ) {}

  @Roles(USER_ROLE.ADMIN)
  @Query(() => StaffInvitationsPage, {
    description:
      'The invited who have not come yet, ended links included, the newest first; for administrators',
  })
  staffInvitations(
    @Args('input', { description: 'The page to read' })
    input: StaffInvitationsInput,
  ): Promise<Page<StaffInvitation>> {
    return this.staffInvitationsService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => StaffInvitation, {
    description:
      'Invites a person to the staff and sends a letter with a link to set a password, valid for 3 days; for administrators. An email with an account or an invitation is refused',
  })
  inviteStaffMember(
    @CurrentUser() author: User,
    @Args('input', { description: 'The name, the email and the role' })
    input: InviteStaffMemberInput,
  ): Promise<StaffInvitation> {
    return this.staffInvitationsService.invite(input, author)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => StaffInvitation, {
    description:
      'Sends a new link, valid for 3 days; the previous one stops working; for administrators',
  })
  resendStaffInvitation(
    @CurrentUser() author: User,
    @IdArg() id: string,
  ): Promise<StaffInvitation> {
    return this.staffInvitationsService.resend(id, author)
  }

  @Public()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Makes the account of an invited person with the token of the link and the password, or gives the account of that email the role and the password and ends its sessions; signs nobody in; open to anyone',
  })
  async acceptStaffInvitation(
    @Args('input', { description: 'The token and the password' })
    input: AcceptStaffInvitationInput,
  ): Promise<boolean> {
    await this.staffInvitationsService.accept(input)

    return true
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => Boolean, {
    description:
      'Removes an invitation, its link stops working; for administrators',
  })
  async cancelStaffInvitation(
    @CurrentUser() author: User,
    @IdArg() id: string,
  ): Promise<boolean> {
    await this.staffInvitationsService.cancel(id, author)

    return true
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => User, {
    description:
      'Gives a user a role; for administrators. The last administrator keeps the role, and a customer with an unconfirmed email gets no role of the staff',
  })
  changeUserRole(
    @CurrentUser() author: User,
    @Args('input', { description: 'The user and the role' })
    input: ChangeUserRoleInput,
  ): Promise<User> {
    return this.staffService.changeRole(input, author)
  }
}
