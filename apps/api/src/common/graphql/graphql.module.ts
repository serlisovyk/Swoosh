import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo'
import { Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { GraphQLModule as NestGraphQLModule } from '@nestjs/graphql'
import { getEnv, type AppEnv } from '../config/index.js'
import { getGraphqlConfig } from './graphql.config.js'

@Module({
  imports: [
    NestGraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      inject: [ConfigService],
      useFactory: (configService: ConfigService<AppEnv, true>) =>
        getGraphqlConfig(getEnv(configService, 'app.isProduction')),
    }),
  ],
})
export class GraphqlModule {}
