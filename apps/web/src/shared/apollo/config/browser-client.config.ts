import { ApolloClient, InMemoryCache } from '@apollo/client-integration-nextjs'
import { readPublicEnv } from '@/shared/config'
import { createApiLink } from './api-link.config'

export function makeBrowserClient() {
  const { apiUrl } = readPublicEnv()

  return new ApolloClient({
    cache: new InMemoryCache(),
    link: createApiLink(apiUrl, { credentials: 'include' }),
  })
}
