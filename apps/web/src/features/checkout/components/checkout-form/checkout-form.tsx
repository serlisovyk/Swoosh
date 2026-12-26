'use client'

import { useState } from 'react'
import { Form } from '@swoosh/forms'
import { settleCartChanges } from '@/features/cart'
import { readPublicEnv } from '@/shared/config'
import { useCreateOrderMutation } from '../../queries'
import {
  createCheckoutFields,
  getCheckoutDefaults,
  toOrderInput,
} from '../../utils'
import { CART_UPDATED_FAILURE } from '../../constants'
import type { CheckoutFormProps, CheckoutValues } from '../../types'
import styles from '../../styles/checkout-form.module.css'

export function CheckoutForm({
  shops,
  cart,
  user,
  onPlaced,
}: CheckoutFormProps) {
  const { createOrder } = useCreateOrderMutation()
  const { turnstileSiteKey } = readPublicEnv()

  const [requestId] = useState(() => crypto.randomUUID())

  async function placeOrder(values: CheckoutValues, captchaToken: string) {
    const wasCartChanging = await settleCartChanges()

    if (wasCartChanging) return CART_UPDATED_FAILURE

    const input = toOrderInput(values, {
      requestId,
      expectedTotal: cart.total,
    })

    const failure = await createOrder(input, captchaToken)

    if (!failure) onPlaced(requestId)

    return failure
  }

  return (
    <Form
      className={styles.form}
      aria-label="Order"
      fields={createCheckoutFields({ shops, cart, user })}
      defaultValues={getCheckoutDefaults(shops, user)}
      captchaSiteKey={turnstileSiteKey}
      submitLabel="Place order"
      submitIcon="arrow-right"
      onSubmit={placeOrder}
    />
  )
}
