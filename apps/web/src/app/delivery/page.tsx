import { SITE_PAGE } from '@swoosh/shared'
import { DeliveryScreen } from '@/features/delivery'
import { ROUTES } from '@/shared/config'
import { getPageTexts } from '@/shared/page-titles'
import { createPageMetadata } from '@/shared/utils'

export async function generateMetadata() {
  const texts = await getPageTexts(SITE_PAGE.DELIVERY)

  return createPageMetadata({ ...texts, path: ROUTES.DELIVERY })
}

export default function DeliveryPage() {
  return <DeliveryScreen />
}
