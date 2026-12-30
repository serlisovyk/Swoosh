import { useParams } from 'react-router'
import { ProductView } from '@/features/products'
import { AdminOnlyPage } from '@/shared/components'
import { useIsAdmin, useIsGuest } from '@/shared/session'

export function ProductPage() {
  const { id = '' } = useParams()
  const isAdmin = useIsAdmin()
  const isGuest = useIsGuest()

  if (!isAdmin && !isGuest) {
    return <AdminOnlyPage heading="Product">{null}</AdminOnlyPage>
  }

  return <ProductView key={id} id={id} />
}
