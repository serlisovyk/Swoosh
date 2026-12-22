import { ApolloDriver, type ApolloDriverConfig } from '@nestjs/apollo'
import { Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { GraphQLModule as NestGraphQLModule } from '@nestjs/graphql'
import { getEnv, type AppEnv } from '@/common/config'
import { getGraphqlConfig } from './graphql.config'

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
