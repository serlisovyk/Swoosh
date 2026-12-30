import { ProductCreation } from '@/features/products'
import { AdminOnlyPage } from '@/shared/components'

export function NewProductPage() {
  return (
    <AdminOnlyPage heading="New product">
      <ProductCreation />
    </AdminOnlyPage>
  )
}
