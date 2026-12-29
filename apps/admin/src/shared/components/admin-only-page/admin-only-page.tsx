import { useIsAdmin, useIsGuest } from '@/shared/session'
import type { ScreenProps } from '../../types'
import { Page } from '../page'

export function AdminOnlyPage({ heading, children }: ScreenProps) {
  const isAdmin = useIsAdmin()
  const isGuest = useIsGuest()

  const isClosed = !isAdmin && !isGuest

  return (
    <Page heading={heading}>
      {isClosed && <p>This section is for administrators only.</p>}
      {!isClosed && children}
    </Page>
  )
}
