import type { ApolloDriverConfig } from '@nestjs/apollo'
import { formatError } from '@/common/errors'
import { MAX_TOKENS } from './graphql.constants'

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
