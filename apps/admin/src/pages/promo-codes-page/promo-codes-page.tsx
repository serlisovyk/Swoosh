import { PromoCodeList } from '@/features/promo-codes'
import { AdminOnlyPage } from '@/shared/components'

export function PromoCodesPage() {
  return (
    <AdminOnlyPage heading="Promo codes">
      <PromoCodeList />
    </AdminOnlyPage>
  )
}
