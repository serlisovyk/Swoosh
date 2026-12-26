'use client'

import { useId, useState } from 'react'
import { Button, Heading, RadioGroup, Textarea } from '@swoosh/ui'
import { CartSums, settleCartChanges } from '@/features/cart'
import {
  Captcha,
  ConsentCheckbox,
  FormFailure,
  useCaptcha,
  useForm,
  type FormValues,
} from '@/shared/forms'
import { PaymentMethod } from '@/shared/graphql/generated'
import { useCreateOrderMutation } from '../../queries'
import { checkCheckoutForm } from '../../validation'
import { toOrderInput } from '../../utils'
import {
  CART_UPDATED_FAILURE,
  CHECKOUT_MESSAGES,
  PAYMENT_CHOICES,
} from '../../constants'
import type { CheckoutFormProps } from '../../types'
import { OrderLines } from '../order-lines'
import { AccountFields } from './account-fields'
import { ContactFields } from './contact-fields'
import { PickupShopChoice } from './pickup-shop-choice'
import styles from './checkout-form.module.css'

export function CheckoutForm({
  shops,
  cart,
  user,
  onPlaced,
}: CheckoutFormProps) {
  const headingId = useId()
  const { createOrder } = useCreateOrderMutation()
  const { captchaRef, sendWithCaptcha } = useCaptcha()

  const [requestId] = useState(() => crypto.randomUUID())

  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({
    messages: CHECKOUT_MESSAGES,
    check: checkCheckoutForm,
    send: sendValues,
  })

  async function sendValues(formValues: FormValues) {
    const wasCartChanging = await settleCartChanges()

    if (wasCartChanging) return CART_UPDATED_FAILURE

    const input = toOrderInput(formValues, {
      requestId,
      expectedTotal: cart.total,
    })

    const failure = await sendWithCaptcha((captchaToken) =>
      createOrder(input, captchaToken),
    )

    if (!failure) onPlaced(requestId)

    return failure
  }

  const { paymentMethod = PaymentMethod.CARD_ON_RECEIPT } = values

  return (
    <form
      ref={formRef}
      action={formAction}
      className={styles.form}
      aria-label="Order"
      noValidate
    >
      <div className={styles.fields}>
        <ContactFields
          user={user}
          values={values}
          fieldMessages={fieldMessages}
        />
        {!user && (
          <AccountFields values={values} fieldMessages={fieldMessages} />
        )}
        <Textarea
          label="Order comment"
          name="comment"
          placeholder="Your comment"
          defaultValue={values.comment}
          error={fieldMessages.comment}
        />
      </div>
      <section className={styles.order} aria-labelledby={headingId}>
        <Heading level={2} id={headingId} className={styles.heading}>
          Your order
        </Heading>
        <OrderLines lines={cart.items} />
        <CartSums cart={cart} />
        <PickupShopChoice
          shops={shops}
          values={values}
          fieldMessages={fieldMessages}
        />
        <RadioGroup
          label="Payment:"
          name="paymentMethod"
          options={PAYMENT_CHOICES}
          defaultValue={paymentMethod}
        />
        <ConsentCheckbox
          isChecked={values.consent === 'on'}
          error={fieldMessages.consent}
        />
        <Captcha ref={captchaRef} />
        {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
        <Button type="submit" icon="arrow-right" isLoading={isSending}>
          Place order
        </Button>
      </section>
    </form>
  )
}
