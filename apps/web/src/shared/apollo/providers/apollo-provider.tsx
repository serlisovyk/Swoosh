'use client'

import type { PropsWithChildren } from 'react'
import { ApolloNextAppProvider } from '@apollo/client-integration-nextjs'
import { makeBrowserClient } from '../config/browser-client.config'

export function ApolloProvider({ children }: PropsWithChildren) {
  return (
    <ApolloNextAppProvider makeClient={makeBrowserClient}>
      {children}
    </ApolloNextAppProvider>
  )
}
