import type { Metadata } from 'next'
import { OrderPlacedScreen } from '@/features/checkout'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Order placed',
}

export default function OrderPlacedPage() {
  return <OrderPlacedScreen />
}
