import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from '@apollo/client'
import { RemoveTypenameFromVariablesLink } from '@apollo/client/link/remove-typename'
import { GRAPHQL_PATH } from '../constants'
import { createUnauthorizedLink } from './unauthorized-link.config'

export function createApiClient(apiUrl: string, onSessionEnd: () => void) {
  const uri = `${apiUrl}${GRAPHQL_PATH}`

  return new ApolloClient({
    cache: new InMemoryCache(),
    link: ApolloLink.from([
      createUnauthorizedLink(onSessionEnd),
      new RemoveTypenameFromVariablesLink(),
      new HttpLink({ uri, credentials: 'include' }),
    ]),
  })
}
