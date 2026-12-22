import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo'
import { Module, type INestApplication } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { GraphQLModule } from '@nestjs/graphql'
import { ErrorsModule } from '../../common/errors/index.js'
import { getGraphqlConfig } from '../../common/graphql/index.js'
import { ValidationModule } from '../../common/validation/index.js'
import { setupApp } from '../../shared/setup/index.js'
import { ProbeResolver } from './probe.resolver.js'
import type { ProbeApp } from './probe-app.types.js'

export async function createProbeApp(isProduction = false): Promise<ProbeApp> {
  @Module({
    imports: [
      ErrorsModule,
      ValidationModule,
      GraphQLModule.forRoot<ApolloDriverConfig>({
        driver: ApolloDriver,
        ...getGraphqlConfig(isProduction),
      }),
    ],
    providers: [ProbeResolver],
  })
  class ProbeModule {}

  const app: INestApplication = await NestFactory.create(ProbeModule, {
    logger: false,
  })

  setupApp(app, { allowedOrigins: [], isProduction })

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
