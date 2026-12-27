import { ApolloProvider } from '@apollo/client/react'
import { RouterProvider } from 'react-router/dom'
import { Toaster } from '@swoosh/ui'
import type { AppProps } from '../../types'

export function App({ client, router }: AppProps) {
  return (
    <ApolloProvider client={client}>
      <RouterProvider router={router} />
      <Toaster />
    </ApolloProvider>
  )
}
