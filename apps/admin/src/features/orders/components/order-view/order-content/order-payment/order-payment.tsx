import { formatPrice } from '@swoosh/shared'
import { PaymentMethod } from '@/shared/graphql/generated'
import { isOpenOrder } from '../../../../utils'
import type { OrderPartProps } from '../../../../types'
import { OrderSection } from '../../../order-section'
import { PaymentCell } from '../../../payment-cell'

export function OrderPayment({ order }: OrderPartProps) {
  const { paymentMethod, total } = order

  const isDue = isOpenOrder(order) && paymentMethod !== PaymentMethod.ONLINE

  return (
    <OrderSection title="Payment">
      <PaymentCell order={order} />
      {isDue && <p>To pay: {formatPrice(total)}</p>}
    </OrderSection>
  )
}
