'use client'

import { useId } from 'react'
import { Heading } from '@swoosh/ui'
import type { CartSummaryProps } from '../../types'
import { CartPromoCode } from '../cart-promo-code'
import { CartSums } from '../cart-sums'
import { PromoCodeForm } from '../promo-code-form'
import headingStyles from '../../styles/heading.module.css'
import styles from './cart-summary.module.css'

export function CartSummary({ cart }: CartSummaryProps) {
  const headingId = useId()

  const { promoCode } = cart

  return (
    <section className={styles.summary} aria-labelledby={headingId}>
      <Heading level={2} id={headingId} className={headingStyles.heading}>
        Summary
      </Heading>
      <CartSums cart={cart} />
      {promoCode ? <CartPromoCode promoCode={promoCode} /> : <PromoCodeForm />}
    </section>
  )
}
