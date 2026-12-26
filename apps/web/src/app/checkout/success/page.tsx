import type { Metadata } from 'next'
import { OrderPlacedScreen } from '@/features/checkout'

export const metadata: Metadata = { robots: { index: false } }

export default function OrderPlacedPage() {
  return <OrderPlacedScreen />
}
