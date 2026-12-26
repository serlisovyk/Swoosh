'use client'

import Link from 'next/link'
import { useId } from 'react'
import { ButtonLink, Heading } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { CartItemState } from '@/shared/graphql/generated'
import type { CartSummaryProps } from '../../types'
import { CartPromoCode } from '../cart-promo-code'
import { CartSums } from '../cart-sums'
import { PromoCodeForm } from '../promo-code-form'
import headingStyles from '../../styles/heading.module.css'
import styles from './cart-summary.module.css'

export function CartSummary({ cart }: CartSummaryProps) {
  const headingId = useId()

  const { items, promoCode } = cart

  const isEachAvailable = items.every(
    ({ state }) => state === CartItemState.AVAILABLE,
  )

  return (
    <section className={styles.summary} aria-labelledby={headingId}>
      <Heading level={2} id={headingId} className={headingStyles.heading}>
        Summary
      </Heading>
      <CartSums cart={cart} />
      {promoCode ? <CartPromoCode promoCode={promoCode} /> : <PromoCodeForm />}
      {isEachAvailable && (
        <ButtonLink as={Link} href={ROUTES.CHECKOUT} icon="arrow-right">
          Checkout
        </ButtonLink>
      )}
      {!isEachAvailable && (
        <p className={styles.hint}>
          To check out, change the quantity of the marked items or remove them.
        </p>
      )}
    </section>
  )
}
