import { formatPrice } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import { CartSums } from '@/features/cart'
import { getDeliveryPrice } from '../../utils/delivery-price'
import type { OrderSummaryProps } from '../../types'
import { OrderLines } from '../order-lines'
import styles from './order-summary.module.css'

export function OrderSummary({
  cart,
  delivery,
  deliveryMethod,
}: OrderSummaryProps) {
  const deliveryPrice = getDeliveryPrice(deliveryMethod, cart.total, delivery)
  const missingSum = delivery.freeCourierFrom - cart.total

  return (
    <>
      <Heading level={2} className={styles.heading}>
        Your order
      </Heading>
      <OrderLines lines={cart.items} />
      <CartSums cart={cart} deliveryPrice={deliveryPrice} />
      {deliveryPrice > 0 && (
        <p className={styles.hint}>
          Add {formatPrice(missingSum)} more for free delivery
        </p>
      )}
    </>
  )
}
