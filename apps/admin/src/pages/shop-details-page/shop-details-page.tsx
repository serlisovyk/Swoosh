import { ShopDetailsSection } from '@/features/shop-details'
import { AdminOnlyPage } from '@/shared/components'

export function ShopDetailsPage() {
  return (
    <AdminOnlyPage heading="Shop details">
      <ShopDetailsSection />
    </AdminOnlyPage>
  )
}
