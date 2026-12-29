import { DELIVERY_METHOD_LABELS, toAddressLine } from '@swoosh/shared'
import { DeliveryMethod } from '@/shared/graphql/generated'
import { RecordSection } from '@/shared/record'
import { isStaffOrder } from '../../../../utils'
import { HIDDEN_TEXT } from '../../../../constants'
import type { OrderPartProps } from '../../../../types'

export function OrderDelivery({ order }: OrderPartProps) {
  const { deliveryMethod, shop } = order

  const isAddressHidden =
    !isStaffOrder(order) && deliveryMethod === DeliveryMethod.COURIER

  return (
    <RecordSection title={DELIVERY_METHOD_LABELS[deliveryMethod]}>
      {isAddressHidden && <p>{HIDDEN_TEXT}</p>}
      {isStaffOrder(order) && order.address && (
        <p>{toAddressLine(order.address)}</p>
      )}
      {shop && (
        <>
          <p>{shop.name}</p>
          <p>{shop.address}</p>
        </>
      )}
    </RecordSection>
  )
}
