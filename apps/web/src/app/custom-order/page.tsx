import { SITE_PAGE_TEXTS } from '@swoosh/shared'
import { CustomOrderScreen } from '@/features/custom-order'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  ...SITE_PAGE_TEXTS.CUSTOM_ORDER,
  path: ROUTES.CUSTOM_ORDER,
})

export default function CustomOrderPage() {
  return <CustomOrderScreen />
}
