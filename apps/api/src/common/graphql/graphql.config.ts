import type { ApolloDriverConfig } from '@nestjs/apollo'
import { formatError } from '../errors/index.js'
import { MAX_TOKENS } from './graphql.constants.js'

export function getGraphqlConfig(isProduction: boolean): ApolloDriverConfig {
  return {
    autoSchemaFile: true,
    sortSchema: true,
    graphiql: !isProduction,
    introspection: !isProduction,
    persistedQueries: false,
    includeStacktraceInErrorResponses: false,
    formatError,
    parseOptions: { maxLexicalTokens: MAX_TOKENS },
  }
}
