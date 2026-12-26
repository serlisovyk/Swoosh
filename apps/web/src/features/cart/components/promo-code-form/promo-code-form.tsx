'use client'

import { Button, Input } from '@swoosh/ui'
import { FormFailure, useForm, type FormValues } from '@/shared/forms'
import { useApplyPromoCodeMutation } from '../../queries'
import { checkPromoCodeForm } from '../../validation'
import { PROMO_CODE_MESSAGES } from '../../constants'
import styles from './promo-code-form.module.css'

export function PromoCodeForm() {
  const { applyPromoCode } = useApplyPromoCodeMutation()

  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({
    messages: PROMO_CODE_MESSAGES,
    check: checkPromoCodeForm,
    send: sendValues,
  })

  function sendValues(formValues: FormValues) {
    const { code = '' } = formValues

    return applyPromoCode({ code })
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className={styles.form}
      aria-label="Promo code"
      noValidate
    >
      <Input
        label="Promo code"
        variant="line"
        name="code"
        autoComplete="off"
        defaultValue={values.code}
        error={fieldMessages.code}
      />
      <Button
        type="submit"
        variant="outline"
        className={styles.apply}
        isLoading={isSending}
      >
        Apply promo code
      </Button>
      {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
    </form>
  )
}
