import { Args, Mutation, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import { Roles, USER_ROLE, User } from '@/modules/identity/users'
import { StaffService } from './staff.service'
import { ChangeUserRoleInput } from './staff.input'

@Resolver()
export class StaffResolver {
  constructor(private readonly staffService: StaffService) {}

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
