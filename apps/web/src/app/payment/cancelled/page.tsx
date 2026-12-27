import type { Metadata } from 'next'
import { PaymentReturnScreen } from '@/features/orders'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata: Metadata = {
  ...HIDDEN_PAGE_METADATA,
  title: 'Payment',
}

export default function PaymentCancelledPage() {
  return <PaymentReturnScreen isFromSuccess={false} />
}
