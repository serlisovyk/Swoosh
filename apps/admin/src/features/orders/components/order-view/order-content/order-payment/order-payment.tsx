import { formatPrice } from '@swoosh/shared'
import { OrderStatus, PaymentMethod } from '@/shared/graphql/generated'
import type { OrderPartProps } from '../../../../types'
import { OrderSection } from '../../../order-section'
import { PaymentCell } from '../../../payment-cell'

export function OrderPayment({ order }: OrderPartProps) {
  const { status, paymentMethod, total } = order

  const isDue =
    status === OrderStatus.PROCESSING && paymentMethod !== PaymentMethod.ONLINE

  return (
    <OrderSection title="Payment">
      <PaymentCell order={order} />
      {isDue && <p>To pay: {formatPrice(total)}</p>}
    </OrderSection>
  )
}
