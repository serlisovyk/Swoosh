import { Args, Mutation, Resolver } from '@nestjs/graphql'
import { CurrentUser } from '@/common/access'
import { UsersService } from './users.service'
import { ProfileInput } from './users.input'
import { User } from './users.types'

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
}
