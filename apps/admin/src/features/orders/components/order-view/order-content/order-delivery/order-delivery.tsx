import { DELIVERY_METHOD_LABELS, toAddressLine } from '@swoosh/shared'
import type { OrderPartProps } from '../../../../types'
import { OrderSection } from '../../../order-section'

export function OrderDelivery({ order }: OrderPartProps) {
  const { deliveryMethod, address, shop } = order

  return (
    <OrderSection title={DELIVERY_METHOD_LABELS[deliveryMethod]}>
      {address && <p>{toAddressLine(address)}</p>}
      {shop && (
        <>
          <p>{shop.name}</p>
          <p>{shop.address}</p>
        </>
      )}
    </OrderSection>
  )
}
