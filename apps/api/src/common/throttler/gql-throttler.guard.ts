import { Inject, Injectable, type ExecutionContext } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { GqlExecutionContext } from '@nestjs/graphql'
import {
  ThrottlerGuard,
  type ThrottlerLimitDetail,
  type ThrottlerRequest,
} from '@nestjs/throttler'
import { getEnv, type AppEnv } from '@/common/config'
import type { GraphqlContext } from '@/shared/types'
import { RateLimitException } from './rate-limit.exception'
import { isSameSecret } from './throttler.utils'
import { WEB_SERVER_SECRET_HEADER } from './throttler.constants'

@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
  @Inject(ConfigService)
  private readonly configService!: ConfigService<AppEnv, true>

  protected override async handleRequest(
    request: ThrottlerRequest,
  ): Promise<boolean> {
    const { context, limit, ttl, throttler } = request

    const isGeneralLimit = limit === throttler.limit && ttl === throttler.ttl

    if (isGeneralLimit && this.isFromWebServer(context)) return true

    return super.handleRequest(request)
  }

  protected override getRequestResponse(context: ExecutionContext) {
    const { req } =
      GqlExecutionContext.create(context).getContext<GraphqlContext>()

    return { req, res: req.res }
  }

  protected override async throwThrottlingException(
    _context: ExecutionContext,
    { timeToBlockExpire }: ThrottlerLimitDetail,
  ): Promise<never> {
    throw new RateLimitException(timeToBlockExpire)
  }

  private isFromWebServer(context: ExecutionContext): boolean {
    const { req } = this.getRequestResponse(context)

    const secret = getEnv(this.configService, 'throttler.webServerSecret')

    return isSameSecret(req.headers[WEB_SERVER_SECRET_HEADER], secret)
  }
}
