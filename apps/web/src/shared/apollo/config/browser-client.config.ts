import { ApolloLink } from '@apollo/client'
import { ApolloClient, InMemoryCache } from '@apollo/client-integration-nextjs'
import { readPublicEnv } from '@/shared/config'
import { createApiLink } from './api-link.config'
import { createUnauthorizedLink } from './unauthorized-link.config'

export function makeBrowserClient() {
  const { apiUrl } = readPublicEnv()

  return new ApolloClient({
    cache: new InMemoryCache(),
    link: ApolloLink.from([
      createUnauthorizedLink(),
      createApiLink(apiUrl, { credentials: 'include' }),
    ]),
  })
}
