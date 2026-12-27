import type { ApolloClient } from '@apollo/client'
import type { RouterProviderProps } from 'react-router/dom'

export interface AppProps {
  client: ApolloClient
  router: RouterProviderProps['router']
}
