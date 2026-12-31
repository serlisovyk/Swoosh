import { StaffSection } from '@/features/staff'
import { AdminOnlyPage } from '@/shared/components'
import { useIsGuest } from '@/shared/session'

export function StaffPage() {
  const isGuest = useIsGuest()

  return (
    <AdminOnlyPage heading="Staff">
      {isGuest && <p>This section is for the staff only.</p>}
      {!isGuest && <StaffSection />}
    </AdminOnlyPage>
  )
}
