'use client'

import { CartPromoCode, PromoCodeForm, useCartQuery } from '@/features/cart'
import { useOpen } from '@/shared/hooks'
import styles from './promo-code-strip.module.css'

export function PromoCodeStrip() {
  const { cart } = useCartQuery()
  const { isOpen, open } = useOpen()

  const promoCode = cart?.promoCode

  return (
    <div className={styles.strip}>
      {promoCode && <CartPromoCode promoCode={promoCode} />}
      {!promoCode && isOpen && (
        <div className={styles.form}>
          <PromoCodeForm />
        </div>
      )}
      {!promoCode && !isOpen && (
        <p className={styles.question}>
          Have a promo code?{' '}
          <button type="button" className={styles.open} onClick={open}>
            Click here to enter it
          </button>
        </p>
      )}
    </div>
  )
}
