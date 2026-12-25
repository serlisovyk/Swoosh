import {
  ApolloClient,
  InMemoryCache,
  registerApolloClient,
} from '@apollo/client-integration-nextjs'
import { readServerEnv } from '@/shared/config'
import { WEB_SERVER_SECRET_HEADER } from '../constants'
import { fetchWithTimeout } from '../utils/fetch-with-timeout'
import { createApiLink } from './api-link.config'

export const { query } = registerApolloClient(() => {
  const { apiUrl, webServerSecret } = readServerEnv()

  return new ApolloClient({
    cache: new InMemoryCache(),
    link: createApiLink(apiUrl, {
      headers: { [WEB_SERVER_SECRET_HEADER]: webServerSecret },
      fetch: fetchWithTimeout,
    }),
  })
})
