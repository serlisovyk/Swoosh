import { Injectable, type ExecutionContext } from '@nestjs/common'
import { GqlExecutionContext } from '@nestjs/graphql'
import { ThrottlerGuard, type ThrottlerLimitDetail } from '@nestjs/throttler'
import type { GraphqlContext } from '@/shared/types'
import { RateLimitException } from './rate-limit.exception'

@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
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
}
