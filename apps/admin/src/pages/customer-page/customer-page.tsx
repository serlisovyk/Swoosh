import { useParams } from 'react-router'
import { CustomerView } from '@/features/customers'
import { AdminOnlyPage } from '@/shared/components'
import { useIsAdmin, useIsGuest } from '@/shared/session'

export function CustomerPage() {
  const { id = '' } = useParams()
  const isAdmin = useIsAdmin()
  const isGuest = useIsGuest()

  if (isAdmin) return <CustomerView key={id} id={id} />

  return (
    <AdminOnlyPage heading="Customers">
      {isGuest && <p>This section is for the staff only.</p>}
    </AdminOnlyPage>
  )
}
