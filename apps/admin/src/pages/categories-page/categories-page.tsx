import { CategoryList } from '@/features/categories'
import { Page } from '@/shared/components'
import { useIsAdmin, useIsGuest } from '@/shared/session'

export function CategoriesPage() {
  const isAdmin = useIsAdmin()
  const isGuest = useIsGuest()

  const isClosed = !isAdmin && !isGuest

  return (
    <Page heading="Categories">
      {isClosed && <p>This section is for administrators only.</p>}
      {!isClosed && <CategoryList />}
    </Page>
  )
}
