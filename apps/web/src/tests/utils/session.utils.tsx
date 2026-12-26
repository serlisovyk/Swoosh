import type { PropsWithChildren } from 'react'
import { SessionContext } from '@/shared/session/context'
import type { Session } from '@/shared/session/types'
import { GUEST } from '../constants'

export function createSessionWrapper(session: Session = GUEST) {
  return function SessionStub({ children }: PropsWithChildren) {
    return <SessionContext value={session}>{children}</SessionContext>
  }
}
