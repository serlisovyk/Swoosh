import { formatPrice } from '@swoosh/shared'
import { PaymentMethod } from '@/shared/graphql/generated'
import { RecordSection } from '@/shared/record'
import { isOpenOrder } from '../../../../utils'
import type { OrderPartProps } from '../../../../types'
import { PaymentCell } from '../../../payment-cell'

export function OrderPayment({ order }: OrderPartProps) {
  const { paymentMethod, total } = order

  const isDue = isOpenOrder(order) && paymentMethod !== PaymentMethod.ONLINE

  return (
    <RecordSection title="Payment">
      <PaymentCell order={order} />
      {isDue && <p>To pay: {formatPrice(total)}</p>}
    </RecordSection>
  )
}
