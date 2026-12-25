import { ApolloLink, HttpLink } from '@apollo/client'
import { RemoveTypenameFromVariablesLink } from '@apollo/client/link/remove-typename'
import { GRAPHQL_PATH } from '../constants'

export function createApiLink(
  origin: string,
  options: HttpLink.Options,
): ApolloLink {
  const uri = `${origin}${GRAPHQL_PATH}`

  return ApolloLink.from([
    new RemoveTypenameFromVariablesLink(),
    new HttpLink({ ...options, uri }),
  ])
}
