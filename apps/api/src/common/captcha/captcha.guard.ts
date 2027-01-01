import {
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { GqlExecutionContext } from '@nestjs/graphql'
import { CAPTCHA_TOKEN_HEADER } from '@swoosh/shared'
import { getEnv, type AppEnv } from '@/common/config'
import type { GraphqlContext } from '@/shared/types'
import { CaptchaException } from './captcha.exception'
import { isTokenAccepted } from './captcha.utils'
import { SITEVERIFY_TIMEOUT_MS, SITEVERIFY_URL } from './captcha.constants'

@Injectable()
export class CaptchaGuard implements CanActivate {
  constructor(private readonly configService: ConfigService<AppEnv, true>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { req } =
      GqlExecutionContext.create(context).getContext<GraphqlContext>()

    const token = req.headers[CAPTCHA_TOKEN_HEADER]

    if (typeof token !== 'string') throw new CaptchaException()

    const secret = getEnv(this.configService, 'captcha.secretKey')

    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
    })

    const answer: unknown = await response.json()

    const isAccepted = isTokenAccepted(answer)

    if (!isAccepted) throw new CaptchaException()

    return true
  }
}
