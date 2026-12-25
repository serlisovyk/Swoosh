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
  @Mutation(() => User, {
    description:
      'Creates the account of a customer, signs in with a session cookie and sends a letter to confirm the email; for anyone, with a captcha',
  })
  async register(
    @Args('input', { description: 'The new account' }) input: NewUserInput,
    @Context() { req }: GraphqlContext,
  ): Promise<User> {
    const { user, token } = await this.authService.register(input)

    setSessionCookie(req.res, token, this.isCookieSecure)

    return user
  }

  @Public()
  @Captcha()
  @Throttle({ default: FIVE_PER_MINUTE_LIMIT })
  @Mutation(() => User, {
    description:
      'Signs in and sets the session cookie, which lives 30 days; for anyone, with a captcha',
  })
  async login(
    @Args('input', { description: 'The email and the password of the account' })
    input: LoginInput,
    @Context() { req }: GraphqlContext,
  ): Promise<User> {
    const { user, token } = await this.authService.login(input)

    setSessionCookie(req.res, token, this.isCookieSecure)

    return user
  }

  @Public()
  @Mutation(() => Boolean, {
    description:
      'Ends the session and removes its cookie; true also without a session',
  })
  async logout(@Context() { req }: GraphqlContext): Promise<boolean> {
    await this.authService.logout(readSessionToken(req.headers.cookie))

    clearSessionCookie(req.res, this.isCookieSecure)

    return true
  }

  @Public()
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Sends a link to set a new password, valid for one hour, if the email has an account; true either way; for anyone, with a captcha',
  })
  async requestPasswordReset(
    @Args('input', { description: 'The email of the account' }) {
      email,
    }: RequestPasswordResetInput,
  ): Promise<boolean> {
    await this.passwordResetService.requestLink(email)

    return true
  }

  @Public()
  @Captcha()
  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Sets a new password with the token of the link and ends every session of the account; for anyone, with a captcha',
  })
  async resetPassword(
    @Args('input', { description: 'The token and the new password' })
    input: ResetPasswordInput,
  ): Promise<boolean> {
    await this.passwordResetService.resetPassword(input)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Confirms the email of the signed-in user with the token of the link',
  })
  async confirmEmail(
    @CurrentUser() { id: userId }: User,
    @Args('input', { description: 'The token of the link' })
    input: ConfirmEmailInput,
  ): Promise<boolean> {
    await this.emailConfirmationService.confirmEmail(userId, input)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Sends the signed-in user a link to confirm the email, valid for 3 days; nothing is sent once it is confirmed',
  })
  async requestEmailConfirmation(
    @CurrentUser() { id: userId }: User,
  ): Promise<boolean> {
    await this.emailConfirmationService.requestLink(userId)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Changes the password of the signed-in user and ends the other sessions of the account',
  })
  async changePassword(
    @CurrentUser() user: User,
    @Args('input', { description: 'The current password and the new one' })
    input: ChangePasswordInput,
    @Context() { req }: GraphqlContext,
  ): Promise<boolean> {
    const token = readSessionToken(req.headers.cookie)

    await this.authService.changePassword(user, input, token)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Sends a link to the new email, valid for 3 days; the email of the signed-in user changes only when it is confirmed',
  })
  async requestEmailChange(
    @CurrentUser() user: User,
    @Args('input', { description: 'The new email and the current password' })
    input: RequestEmailChangeInput,
  ): Promise<boolean> {
    await this.emailChangeService.requestChange(user, input)

    return true
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Moves the signed-in user to the new email with the token of the link, ends the other sessions and writes to the old email',
  })
  async confirmEmailChange(
    @CurrentUser() user: User,
    @Args('input', { description: 'The token of the link' })
    input: ConfirmEmailChangeInput,
    @Context() { req }: GraphqlContext,
  ): Promise<boolean> {
    const token = readSessionToken(req.headers.cookie)

    await this.emailChangeService.confirmChange(user, input, token)

    return true
  }

  @Query(() => User, { description: 'The signed-in user' })
  me(@CurrentUser() user: User): User {
    return user
  }
}
