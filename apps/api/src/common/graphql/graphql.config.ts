import type { ApolloDriverConfig } from '@nestjs/apollo'
import { formatError } from '../errors/index.js'

export function getGraphqlConfig(isProduction: boolean): ApolloDriverConfig {
  return {
    autoSchemaFile: true,
    sortSchema: true,
    graphiql: !isProduction,
    introspection: !isProduction,
    persistedQueries: false,
    autoTransformHttpErrors: false,
    includeStacktraceInErrorResponses: false,
    formatError,
  }
}
