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
  @Query(() => UsersPage)
  users(@Args('input') input: UsersInput): Promise<Page<User>> {
    return this.usersService.findPage(input)
  }

  @Roles(USER_ROLE.ADMIN)
  @Mutation(() => User)
  changeUserRole(@Args('input') input: ChangeUserRoleInput): Promise<User> {
    return this.usersService.changeRole(input)
  }

  @Mutation(() => User)
  updateProfile(
    @CurrentUser() { id: userId }: User,
    @Args('input') input: ProfileInput,
  ): Promise<User> {
    return this.usersService.updateProfile(userId, input)
  }

  @Query(() => Address, { nullable: true })
  myAddress(@CurrentUser() { id: userId }: User): Promise<Address | undefined> {
    return this.usersService.findAddress(userId)
  }

  @Mutation(() => Address)
  updateAddress(
    @CurrentUser() { id: userId }: User,
    @Args('input') input: AddressInput,
  ): Promise<Address | undefined> {
    return this.usersService.updateAddress(userId, input)
  }
}
