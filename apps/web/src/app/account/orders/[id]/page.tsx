import type { Metadata } from 'next'
import { AccountOrderScreen } from '@/features/orders'
import type { RoutePageProps } from '@/shared/types'

export const metadata: Metadata = { title: 'Order' }

export default function OrderPage({ params }: RoutePageProps<'ACCOUNT_ORDER'>) {
  return <AccountOrderScreen params={params} />
}
