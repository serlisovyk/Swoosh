'use client'

import type { PropsWithChildren } from 'react'
import { API_FAILURE_CODE } from '@/shared/apollo'
import { SessionContext } from '../context'
import { useCurrentUserQuery } from '../queries'
import type { Session } from '../types'

export function SessionProvider({ children }: PropsWithChildren) {
  const { user, failure, retry } = useCurrentUserQuery()

  const isGuest = failure?.code === API_FAILURE_CODE.UNAUTHORIZED

  const session: Session = {
    user,
    isLoading: !user && !failure,
    isLoggedIn: Boolean(user),
    isGuest,
    errorMessage: isGuest ? undefined : failure?.message,
    retry,
  }

  return <SessionContext value={session}>{children}</SessionContext>
}
