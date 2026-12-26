import type { PropsWithChildren } from 'react'
import { ApolloProvider } from '@apollo/client/react'
import { SessionContext } from '@/shared/session/context'
import type { Session } from '@/shared/session/types'
import { GUEST } from '../constants'
import { createApiClient } from './api-client.utils'

export function createSessionWrapper(
  session: Session = GUEST,
  { client } = createApiClient(),
) {
  return function SessionStub({ children }: PropsWithChildren) {
    return (
      <ApolloProvider client={client}>
        <SessionContext value={session}>{children}</SessionContext>
      </ApolloProvider>
    )
  }
}
