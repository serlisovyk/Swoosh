import { useSearchParams } from 'react-router'
import { ProductCopy, ProductCreation } from '@/features/products'
import { AdminOnlyPage } from '@/shared/components'
import { COPY_SOURCE_PARAM } from '@/shared/config'
import { useIsAdmin, useIsGuest } from '@/shared/session'

export function NewProductPage() {
  const [searchParams] = useSearchParams()
  const isAdmin = useIsAdmin()
  const isGuest = useIsGuest()

  const sourceId = searchParams.get(COPY_SOURCE_PARAM)
  const isAllowed = isAdmin || isGuest

  if (sourceId && isAllowed) {
    return <ProductCopy key={sourceId} id={sourceId} />
  }

  return (
    <AdminOnlyPage heading="New product">
      <ProductCreation />
    </AdminOnlyPage>
  )
}
