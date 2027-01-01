import { SubscriberList } from '@/features/subscribers'
import { AdminOnlyPage } from '@/shared/components'
import { useIsGuest } from '@/shared/session'

export function SubscribersPage() {
  const isGuest = useIsGuest()

  return (
    <AdminOnlyPage heading="Subscribers">
      {isGuest && <p>This section is for the staff only.</p>}
      {!isGuest && <SubscriberList />}
    </AdminOnlyPage>
  )
}
