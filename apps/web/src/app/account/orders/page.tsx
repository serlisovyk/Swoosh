import type { Metadata } from 'next'
import { OrderHistoryScreen } from '@/features/orders'

export const metadata: Metadata = { title: 'Order history' }

export default function OrdersPage() {
  return <OrderHistoryScreen />
}
