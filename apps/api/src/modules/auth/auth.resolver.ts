import { ConfigService } from '@nestjs/config'
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { getEnv, type AppEnv } from '@/common/config'
import { NewUserInput, User } from '@/modules/users'
import type { GraphqlContext } from '@/shared/types'
import { AuthService } from './auth.service'
import { setSessionCookie } from './auth.utils'
import { REGISTER_LIMIT } from './auth.constants'

@Resolver()
export class AuthResolver {
  private readonly isCookieSecure: boolean

  constructor(
    private readonly authService: AuthService,
    configService: ConfigService<AppEnv, true>,
  ) {
    this.isCookieSecure = getEnv(configService, 'app.isProduction')
  }

  @Public()
  @Captcha()
  @Throttle({ default: REGISTER_LIMIT })
  @Mutation(() => User)
  async register(
    @Args('input') input: NewUserInput,
    @Context() { req }: GraphqlContext,
  ): Promise<User> {
    const { user, token } = await this.authService.register(input)

    setSessionCookie(req.res, token, this.isCookieSecure)

    return user
  }

  @Query(() => User)
  me(@CurrentUser() user: User): User {
    return user
  }
}
