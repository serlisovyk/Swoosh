import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { ThrottlerModule as NestThrottlerModule } from '@nestjs/throttler'
import { GqlThrottlerGuard } from './gql-throttler.guard'
import { GENERAL_LIMIT } from './throttler.constants'

@Module({
  imports: [NestThrottlerModule.forRoot([GENERAL_LIMIT])],
  providers: [{ provide: APP_GUARD, useClass: GqlThrottlerGuard }],
})
export class ThrottlerModule {}
