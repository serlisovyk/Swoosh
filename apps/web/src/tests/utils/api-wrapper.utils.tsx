import type { PropsWithChildren } from 'react'
import type { ApolloClient } from '@apollo/client'
import { ApolloProvider } from '@apollo/client/react'

export function createApiWrapper(client: ApolloClient) {
  return function ApiStub({ children }: PropsWithChildren) {
    return <ApolloProvider client={client}>{children}</ApolloProvider>
  }
}
