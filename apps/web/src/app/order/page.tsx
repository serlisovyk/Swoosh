import type { Metadata } from 'next'
import { EmailedOrderScreen } from '@/features/orders'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Order',
}

export default function OrderPage() {
  return <EmailedOrderScreen />
}
