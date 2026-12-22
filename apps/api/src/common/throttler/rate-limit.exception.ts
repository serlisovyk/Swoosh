import { HttpException, HttpStatus } from '@nestjs/common'
import { RATE_LIMIT_MESSAGE } from './throttler.constants'

export class RateLimitException extends HttpException {
  constructor(readonly retryAfter: number) {
    super(RATE_LIMIT_MESSAGE, HttpStatus.TOO_MANY_REQUESTS)
  }
}
