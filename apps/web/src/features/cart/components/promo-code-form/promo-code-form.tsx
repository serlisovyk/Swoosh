'use client'

import { Form } from '@swoosh/forms'
import { useApplyPromoCodeMutation } from '../../queries'
import { PROMO_CODE_FIELDS } from '../../constants'
import styles from './promo-code-form.module.css'

export function PromoCodeForm() {
  const { applyPromoCode } = useApplyPromoCodeMutation()

  return (
    <Form
      className={styles.form}
      aria-label="Promo code"
      fields={PROMO_CODE_FIELDS}
      submitLabel="Apply promo code"
      submitVariant="outline"
      submitClassName={styles.apply}
      onSubmit={applyPromoCode}
    />
  )
}
