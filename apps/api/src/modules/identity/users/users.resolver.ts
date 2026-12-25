import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import type { Page } from '@/common/pagination'
import { UsersService } from './users.service'
import {
  AddressInput,
  ChangeUserRoleInput,
  ProfileInput,
  UsersInput,
} from './users.input'
import { Address, User, UsersPage } from './users.models'
import { Roles } from './roles.decorator'
import { USER_ROLE } from './users.enums'

@Resolver()
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Roles(USER_ROLE.ADMIN)
  @Query(() => UsersPage, {
    description: 'The accounts, the newest first; for administrators',
  })
  users(
    @Args('input', { description: 'Which accounts and which page' })
    input: UsersInput,
  ): Promise<Page<User>> {
    return this.usersService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => User, {
    description:
      'Gives a user a role; for administrators. The last administrator keeps the role',
  })
  changeUserRole(
    @Args('input', { description: 'The user and the role' })
    input: ChangeUserRoleInput,
  ): Promise<User> {
    return this.usersService.changeRole(input)
  }

  @Mutation(() => User, {
    description:
      'Changes the name and the phone of the signed-in user: a field left out stays, null clears it',
  })
  updateProfile(
    @CurrentUser() { id: userId }: User,
    @Args('input', { description: 'The name and the phone' })
    input: ProfileInput,
  ): Promise<User> {
    return this.usersService.updateProfile(userId, input)
  }

  @Query(() => Address, {
    nullable: true,
    description:
      'The saved address of the signed-in user; null when none was saved',
  })
  myAddress(@CurrentUser() { id: userId }: User): Promise<Address | undefined> {
    return this.usersService.findAddress(userId)
  }

  @Mutation(() => Address, {
    description:
      'Saves the address of the signed-in user: a field left out stays, null clears it',
  })
  updateAddress(
    @CurrentUser() { id: userId }: User,
    @Args('input', { description: 'The fields of the address to change' })
    input: AddressInput,
  ): Promise<Address | undefined> {
    return this.usersService.updateAddress(userId, input)
  }
}
