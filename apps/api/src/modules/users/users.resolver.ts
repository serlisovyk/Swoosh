import { Args, Mutation, Query, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import { UsersService } from './users.service'
import { AddressInput, ProfileInput } from './users.input'
import { Address, User } from './users.types'

@Resolver()
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Mutation(() => User)
  updateProfile(
    @CurrentUser() user: User,
    @Args('input') input: ProfileInput,
  ): Promise<User> {
    return this.usersService.updateProfile(user.id, input)
  }

  @Query(() => Address, { nullable: true })
  myAddress(@CurrentUser() user: User): Promise<Address | undefined> {
    return this.usersService.findAddress(user.id)
  }

  @Mutation(() => Address)
  updateAddress(
    @CurrentUser() user: User,
    @Args('input') input: AddressInput,
  ): Promise<Address | undefined> {
    return this.usersService.updateAddress(user.id, input)
  }
}
