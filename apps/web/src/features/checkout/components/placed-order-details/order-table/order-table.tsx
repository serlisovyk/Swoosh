import { formatPrice } from '@swoosh/shared'
import {
  DELIVERY_METHOD_LABELS,
  PAYMENT_METHOD_LABELS,
} from '../../../constants'
import type { PlacedOrderProps } from '../../../types'
import { OrderItemRow } from './order-item-row'
import styles from './order-table.module.css'

export function OrderTable({ order }: PlacedOrderProps) {
  const {
    items,
    subtotal,
    discount,
    promoCode,
    promoDiscount,
    deliveryPrice,
    deliveryMethod,
    shop,
    paymentMethod,
    total,
  } = order

  const delivery = DELIVERY_METHOD_LABELS[deliveryMethod]

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Product</th>
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <OrderItemRow
            key={`${item.slug}-${item.color}-${item.size}`}
            item={item}
          />
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Subtotal:</th>
          <td>{formatPrice(subtotal)}</td>
        </tr>
        {discount > 0 && (
          <tr>
            <th scope="row">Discount:</th>
            <td>−{formatPrice(discount)}</td>
          </tr>
        )}
        {promoDiscount > 0 && (
          <tr>
            <th scope="row">Promo code {promoCode}:</th>
            <td>−{formatPrice(promoDiscount)}</td>
          </tr>
        )}
        <tr>
          <th scope="row">Delivery:</th>
          <td>{deliveryPrice > 0 ? formatPrice(deliveryPrice) : 'Free'}</td>
        </tr>
        <tr>
          <th scope="row">Delivery method:</th>
          <td>{shop ? `${delivery} (${shop.name})` : delivery}</td>
        </tr>
        <tr>
          <th scope="row">Payment method:</th>
          <td>{PAYMENT_METHOD_LABELS[paymentMethod]}</td>
        </tr>
        <tr className={styles.total}>
          <th scope="row">Total:</th>
          <td>{formatPrice(total)}</td>
        </tr>
      </tfoot>
    </table>
  )
}
