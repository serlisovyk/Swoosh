import { DeliveryScreen } from '@/features/delivery'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  title: 'Delivery and payment',
  description:
    'How to get your order and how to pay for it: by courier or free pickup, by card or on receipt.',
  path: ROUTES.DELIVERY,
})

export default function DeliveryPage() {
  return <DeliveryScreen />
}
