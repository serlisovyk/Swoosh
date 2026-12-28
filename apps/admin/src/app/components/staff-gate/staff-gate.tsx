import {
  Outlet,
  ScrollRestoration,
  useLoaderData,
  useRevalidator,
} from 'react-router'
import { LoadFailure } from '@swoosh/ui'
import { GuestBar, LogOutButton, NoAccess } from '@/features/auth'
import { Screen } from '@/shared/components'
import { Shell } from '@/shared/layout'
import {
  STAFF_ROLES,
  type PanelContext,
  type StaffAccess,
} from '@/shared/session'

export function StaffGate() {
  const { user, isGuest = false, failure } = useLoaderData<StaffAccess>()
  const { revalidate } = useRevalidator()

  if (failure) {
    return (
      <Screen heading="No connection">
        <LoadFailure message={failure.message} onRetry={revalidate} />
      </Screen>
    )
  }

  if (user && !STAFF_ROLES.includes(user.role)) {
    return <NoAccess email={user.email} />
  }

  const context: PanelContext = { isGuest }

  return (
    <Shell user={user} logOutButton={<LogOutButton />}>
      {isGuest && <GuestBar />}
      <Outlet context={context} />
      <ScrollRestoration />
    </Shell>
  )
}
