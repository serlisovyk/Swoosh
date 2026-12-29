import { CategoryList } from '@/features/categories'
import { AdminOnlyPage } from '@/shared/components'

export function CategoriesPage() {
  return (
    <AdminOnlyPage heading="Categories">
      <CategoryList />
    </AdminOnlyPage>
  )
}
