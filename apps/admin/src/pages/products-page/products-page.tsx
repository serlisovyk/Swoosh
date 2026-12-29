import { ProductList } from '@/features/products'
import { AdminOnlyPage } from '@/shared/components'

export function ProductsPage() {
  return (
    <AdminOnlyPage heading="Products">
      <ProductList />
    </AdminOnlyPage>
  )
}
