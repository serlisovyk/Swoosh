import { SITE_PAGE_TEXTS } from '@swoosh/shared'
import { DeliveryScreen } from '@/features/delivery'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  ...SITE_PAGE_TEXTS.DELIVERY,
  path: ROUTES.DELIVERY,
})

export default function DeliveryPage() {
  return <DeliveryScreen />
}
