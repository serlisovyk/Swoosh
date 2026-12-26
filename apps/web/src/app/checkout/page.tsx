import type { Metadata } from 'next'
import { CheckoutScreen } from '@/features/checkout'

export const metadata: Metadata = { robots: { index: false } }

export default function CheckoutPage() {
  return <CheckoutScreen />
}
