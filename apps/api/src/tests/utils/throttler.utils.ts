import { ThrottlerGuard } from '@nestjs/throttler'
import { jest } from '@jest/globals'

export function acceptEveryCall(): void {
  jest.spyOn(ThrottlerGuard.prototype, 'canActivate').mockResolvedValue(true)
}
