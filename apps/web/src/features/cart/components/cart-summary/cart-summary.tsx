'use client'

import { useId } from 'react'
import { formatPrice } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import type { CartSummaryProps } from '../../types'
import headingStyles from '../../styles/heading.module.css'
import styles from './cart-summary.module.css'

export function CartSummary({ cart }: CartSummaryProps) {
  const headingId = useId()

  const { subtotal, discount, total } = cart

  return (
    <section className={styles.summary} aria-labelledby={headingId}>
      <Heading level={2} id={headingId} className={headingStyles.heading}>
        Summary
      </Heading>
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
        <div className={styles.row}>
          <dt className={styles.label}>Total</dt>
          <dd className={styles.amount}>{formatPrice(total)}</dd>
        </div>
      </dl>
    </section>
  )
}
