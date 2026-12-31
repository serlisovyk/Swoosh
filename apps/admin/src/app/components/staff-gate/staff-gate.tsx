import {
  Outlet,
  ScrollRestoration,
  useLoaderData,
  useRevalidator,
} from 'react-router'
import { LoadFailure } from '@swoosh/ui'
import { GuestBar, LogOutButton, NoAccess } from '@/features/auth'
import { NotificationBell } from '@/features/notifications'
import { SearchWindow, toSearchViewer } from '@/features/search'
import { Screen } from '@/shared/components'
import { UserRole } from '@/shared/graphql/generated'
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

  const role = user?.role
  const isAdmin = role === UserRole.ADMIN

  const userId = user?.id

  const context: PanelContext = { isGuest, isAdmin, role, userId }
  const viewer = toSearchViewer(role)

  return (
    <Shell
      key={role}
      user={user}
      logOutButton={<LogOutButton />}
      searchWindow={<SearchWindow viewer={viewer} />}
      notificationBell={!isGuest && <NotificationBell />}
    >
      {isGuest && <GuestBar />}
      <Outlet context={context} />
      <ScrollRestoration />
    </Shell>
  )
}
