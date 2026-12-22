import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo'
import { Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { GraphQLModule } from '@nestjs/graphql'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { ConfigModule } from '@/common/config'
import { ErrorsModule } from '@/common/errors'
import { getGraphqlConfig } from '@/common/graphql'
import { ThrottlerModule } from '@/common/throttler'
import { ValidationModule } from '@/common/validation'
import { setupApp } from '@/shared/setup'
import { ProbeResolver } from './probe.resolver'
import type { ProbeApp } from './probe-app.types'

export async function createProbeApp(
  isProduction = false,
  trustedProxies = 0,
): Promise<ProbeApp> {
  @Module({
    imports: [
      ConfigModule,
      ErrorsModule,
      ValidationModule,
      ThrottlerModule,
      GraphQLModule.forRoot<ApolloDriverConfig>({
        driver: ApolloDriver,
        ...getGraphqlConfig(isProduction),
      }),
    ],
    providers: [ProbeResolver],
  })
  class ProbeModule {}

  const app = await NestFactory.create<NestExpressApplication>(ProbeModule, {
    logger: false,
  })

  setupApp(app, { allowedOrigins: [], isProduction, trustedProxies })

  await app.listen(0, '127.0.0.1')

  const url = `${await app.getUrl()}/graphql`

  async function send(body: unknown, init: RequestInit = {}) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      ...init,
    })

    const text = await response.text()

    return { status: response.status, text }
  }

  return { app, url, send }
}
