import { formatPrice } from '@swoosh/shared'
import type { CartSumsProps } from '../../types'
import styles from './cart-sums.module.css'

export function CartSums({ cart }: CartSumsProps) {
  const { subtotal, discount, total, promoCode } = cart

  return (
    <dl className={styles.sums}>
      <div className={styles.row}>
        <dt className={styles.label}>Subtotal</dt>
        <dd className={styles.amount}>{formatPrice(subtotal)}</dd>
      </div>
      {discount > 0 && (
        <div className={styles.row}>
          <dt className={styles.label}>Discount</dt>
          <dd className={styles.amount}>−{formatPrice(discount)}</dd>
        </div>
      )}
      {promoCode && promoCode.discount > 0 && (
        <div className={styles.row}>
          <dt className={styles.label}>
            <span className={styles.code}>Promo code {promoCode.code}</span>
          </dt>
          <dd className={styles.amount}>−{formatPrice(promoCode.discount)}</dd>
        </div>
      )}
      <div className={styles.row}>
        <dt className={styles.label}>Total</dt>
        <dd className={styles.amount}>{formatPrice(total)}</dd>
      </div>
    </dl>
  )
}
