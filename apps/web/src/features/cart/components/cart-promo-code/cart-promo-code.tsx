'use client'

import { useRemovePromoCodeMutation } from '../../queries'
import { PROMO_CODE_PROBLEM_MESSAGES } from '../../constants'
import type { CartPromoCodeProps } from '../../types'
import styles from './cart-promo-code.module.css'

export function CartPromoCode({ promoCode }: CartPromoCodeProps) {
  const { removePromoCode } = useRemovePromoCodeMutation()

  const { code, problem } = promoCode

  return (
    <div className={styles.promoCode}>
      <span className={styles.code}>{code}</span>
      <button
        type="button"
        className={styles.remove}
        aria-label={`Remove promo code ${code}`}
        onClick={() => void removePromoCode()}
      >
        Remove
      </button>
      {problem && (
        <p className={styles.problem}>{PROMO_CODE_PROBLEM_MESSAGES[problem]}</p>
      )}
    </div>
  )
}
