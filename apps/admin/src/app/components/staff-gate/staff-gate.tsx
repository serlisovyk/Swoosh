import {
  Outlet,
  ScrollRestoration,
  useLoaderData,
  useRevalidator,
} from 'react-router'
import { LoadFailure } from '@swoosh/ui'
import { LogOutButton, NoAccess } from '@/features/auth'
import { Screen } from '@/shared/components'
import { Shell } from '@/shared/layout'
import { STAFF_ROLES, type StaffAccess } from '@/shared/session'

export function StaffGate() {
  const { user, failure } = useLoaderData<StaffAccess>()
  const { revalidate } = useRevalidator()

  if (failure) {
    return (
      <Screen heading="No connection">
        <LoadFailure message={failure.message} onRetry={revalidate} />
      </Screen>
    )
  }

  const isStaff = STAFF_ROLES.includes(user.role)

  if (!isStaff) return <NoAccess email={user.email} />

  return (
    <Shell user={user} logOutButton={<LogOutButton />}>
      <Outlet />
      <ScrollRestoration />
    </Shell>
  )
}
