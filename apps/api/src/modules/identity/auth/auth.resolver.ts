import { ConfigService } from '@nestjs/config'
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser, Public } from '@/common/access'
import { Captcha } from '@/common/captcha'
import { getEnv, type AppEnv } from '@/common/config'
import {
  FIVE_PER_FIVE_MINUTES_LIMIT,
  FIVE_PER_MINUTE_LIMIT,
} from '@/common/throttler'
import { NewUserInput, User } from '@/modules/identity/users'
import type { GraphqlContext } from '@/shared/types'
import { AuthService } from './auth.service'
import { EmailChangeService } from './email-change.service'
import { EmailConfirmationService } from './email-confirmation.service'
import { PasswordResetService } from './password-reset.service'
import {
  ChangePasswordInput,
  ConfirmEmailChangeInput,
  ConfirmEmailInput,
  LoginInput,
  RequestEmailChangeInput,
  RequestPasswordResetInput,
  ResetPasswordInput,
} from './auth.input'
import {
  clearSessionCookie,
  readSessionToken,
  setSessionCookie,
} from './auth.utils'

@Resolver()
export class AuthResolver {
  private readonly isCookieSecure: boolean

  constructor(
    private readonly authService: AuthService,
    private readonly passwordResetService: PasswordResetService,
    private readonly emailConfirmationService: EmailConfirmationService,
    private readonly emailChangeService: EmailChangeService,
    configService: ConfigService<AppEnv, true>,
  ) {
    this.isCookieSecure = getEnv(configService, 'app.isProduction')
  }

  @Public()
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => User)
  async register(
    @Args('input') input: NewUserInput,
    @Context() { req }: GraphqlContext,
  ): Promise<User> {
    const { user, token } = await this.authService.register(input)

    setSessionCookie(req.res, token, this.isCookieSecure)

    return user
  }

  @Public()
  @Captcha()
  @Throttle({ default: FIVE_PER_MINUTE_LIMIT })
  @Mutation(() => User)
  async login(
    @Args('input') input: LoginInput,
    @Context() { req }: GraphqlContext,
  ): Promise<User> {
    const { user, token } = await this.authService.login(input)

    setSessionCookie(req.res, token, this.isCookieSecure)

    return user
  }

  @Public()
  @Mutation(() => Boolean)
  async logout(@Context() { req }: GraphqlContext): Promise<boolean> {
    await this.authService.logout(readSessionToken(req.headers.cookie))

    clearSessionCookie(req.res, this.isCookieSecure)

    return true
  }

  @Public()
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean)
  async requestPasswordReset(
    @Args('input') { email }: RequestPasswordResetInput,
  ): Promise<boolean> {
    await this.passwordResetService.requestLink(email)

    return true
  }

  @Public()
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean)
  async resetPassword(
    @Args('input') input: ResetPasswordInput,
  ): Promise<boolean> {
    await this.passwordResetService.resetPassword(input)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean)
  async confirmEmail(
    @CurrentUser() { id: userId }: User,
    @Args('input') input: ConfirmEmailInput,
  ): Promise<boolean> {
    await this.emailConfirmationService.confirmEmail(userId, input)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean)
  async requestEmailConfirmation(
    @CurrentUser() { id: userId }: User,
  ): Promise<boolean> {
    await this.emailConfirmationService.requestLink(userId)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean)
  async changePassword(
    @CurrentUser() user: User,
    @Args('input') input: ChangePasswordInput,
    @Context() { req }: GraphqlContext,
  ): Promise<boolean> {
    const token = readSessionToken(req.headers.cookie)

    await this.authService.changePassword(user, input, token)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean)
  async requestEmailChange(
    @CurrentUser() user: User,
    @Args('input') input: RequestEmailChangeInput,
  ): Promise<boolean> {
    await this.emailChangeService.requestChange(user, input)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean)
  async confirmEmailChange(
    @CurrentUser() user: User,
    @Args('input') input: ConfirmEmailChangeInput,
    @Context() { req }: GraphqlContext,
  ): Promise<boolean> {
    const token = readSessionToken(req.headers.cookie)

    await this.emailChangeService.confirmChange(user, input, token)

    return true
  }

  @Query(() => User)
  me(@CurrentUser() user: User): User {
    return user
  }
}
