import { Screen } from '@/shared/components'
import type { NoAccessProps } from '../../types'
import { GuestViewButton } from '../guest-view-button'
import { LogOutButton } from '../log-out-button'

export function NoAccess({ email }: NoAccessProps) {
  return (
    <Screen heading="No access">
      <p>
        You are signed in as {email}. Only the staff of the shop can open the
        panel.
      </p>
      <LogOutButton />
      <GuestViewButton />
    </Screen>
  )
}
