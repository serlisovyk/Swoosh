import { ApolloProvider } from '@apollo/client/react'
import { RouterProvider } from 'react-router/dom'
import type { AppProps } from '../types'

export function Providers({ client, router }: AppProps) {
  return (
    <ApolloProvider client={client}>
      <RouterProvider router={router} useTransitions={false} />
    </ApolloProvider>
  )
}
