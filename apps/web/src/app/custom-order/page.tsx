import { CustomOrderScreen } from '@/features/custom-order'
import { ROUTES } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'

export const metadata = createPageMetadata({
  title: 'Custom order',
  description:
    'Ask for a pair that our catalog does not have, and we will try to get it for you.',
  path: ROUTES.CUSTOM_ORDER,
})

export default function CustomOrderPage() {
  return <CustomOrderScreen />
}
