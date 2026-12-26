import { PaymentReturnScreen } from '@/features/orders'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'

export const metadata = HIDDEN_PAGE_METADATA

export default function PaymentSuccessPage() {
  return <PaymentReturnScreen isFromSuccess />
}
