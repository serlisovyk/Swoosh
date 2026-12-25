import { ConfigService } from '@nestjs/config'
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql'
import { Throttle } from '@nestjs/throttler'
import { CurrentUser } from '@/common/access'
import { getEnv, type AppEnv } from '@/common/config'
import { FIVE_PER_FIVE_MINUTES_LIMIT } from '@/common/throttler'
import { clearSessionCookie } from '@/modules/identity/auth'
import type { User } from '@/modules/identity/users'
import type { GraphqlContext } from '@/shared/types'
import { AccountService } from './account.service'
import { DeleteAccountInput } from './account.input'

@Resolver()
export class AccountResolver {
  private readonly isCookieSecure: boolean

  constructor(
    private readonly accountService: AccountService,
    configService: ConfigService<AppEnv, true>,
  ) {
    this.isCookieSecure = getEnv(configService, 'app.isProduction')
  }

  @Throttle({ default: FIVE_PER_FIVE_MINUTES_LIMIT })
  @Mutation(() => Boolean, {
    description:
      'Deletes the account of the signed-in user with its reviews, favorites, cart and address; orders stay. The last administrator keeps the account',
  })
  async deleteAccount(
    @CurrentUser() user: User,
    @Args('input', { description: 'The current password' })
    input: DeleteAccountInput,
    @Context() { req }: GraphqlContext,
  ): Promise<boolean> {
    await this.accountService.delete(user, input)

    clearSessionCookie(req.res, this.isCookieSecure)

    return true
  }
}
