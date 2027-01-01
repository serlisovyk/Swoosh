import { SITE_PAGE } from '@swoosh/shared'
import { CustomOrderScreen } from '@/features/custom-order'
import { ROUTES } from '@/shared/config'
import { getPageTexts } from '@/shared/page-titles'
import { createPageMetadata } from '@/shared/utils'

export async function generateMetadata() {
  const texts = await getPageTexts(SITE_PAGE.CUSTOM_ORDER)

  return createPageMetadata({ ...texts, path: ROUTES.CUSTOM_ORDER })
}

export default function CustomOrderPage() {
  return <CustomOrderScreen />
}
