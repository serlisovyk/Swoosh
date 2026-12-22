import type { ApolloDriverConfig } from '@nestjs/apollo'

export function getGraphqlConfig(isProduction: boolean): ApolloDriverConfig {
  return {
    autoSchemaFile: true,
    sortSchema: true,
    graphiql: !isProduction,
    introspection: !isProduction,
    persistedQueries: false,
  }
}
