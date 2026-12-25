import { HttpException, HttpStatus } from '@nestjs/common'

export class RateLimitException extends HttpException {
  constructor(readonly retryAfter: number) {
    super('Too many requests', HttpStatus.TOO_MANY_REQUESTS)
  }
}
