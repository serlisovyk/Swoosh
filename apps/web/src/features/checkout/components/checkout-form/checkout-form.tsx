'use client'

import { useState } from 'react'
import { Form } from '@swoosh/forms'
import { toAddressInput, useUpdateAddressMutation } from '@/features/account'
import { settleCartChanges } from '@/features/cart'
import { planPayment } from '@/features/orders'
import { readPublicEnv } from '@/shared/config'
import { PaymentMethod } from '@/shared/graphql/generated'
import { useCreateOrderMutation } from '../../queries'
import {
  createCheckoutFields,
  getCheckoutDefaults,
  getDeliveryPrice,
  toOrderInput,
} from '../../utils'
import { CART_UPDATED_FAILURE } from '../../constants'
import type { CheckoutFormProps, CheckoutValues } from '../../types'
import styles from '../../styles/checkout-form.module.css'

export function CheckoutForm({
  delivery,
  cart,
  user,
  address,
  onPlaced,
}: CheckoutFormProps) {
  const { createOrder } = useCreateOrderMutation()
  const { saveAddress } = useUpdateAddressMutation()
  const { turnstileSiteKey } = readPublicEnv()

  const [requestId] = useState(() => crypto.randomUUID())

  async function handlePlaceOrder(
    values: CheckoutValues,
    captchaToken: string,
  ) {
    const wasCartChanging = await settleCartChanges()

    if (wasCartChanging) return CART_UPDATED_FAILURE

    const deliveryPrice = getDeliveryPrice(
      values.deliveryMethod,
      cart.total,
      delivery,
    )

    const input = toOrderInput(values, {
      requestId,
      expectedTotal: cart.total + deliveryPrice,
    })

    const failure = await createOrder(input, captchaToken)

    if (failure) return failure

    if (values.paymentMethod === PaymentMethod.ONLINE) planPayment(requestId)

    onPlaced(requestId)

    if (values.saveAddress && input.address) {
      await saveAddress(toAddressInput(values.address))
    }
  }

  return (
    <Form
      className={styles.form}
      aria-label="Order"
      fields={createCheckoutFields({ delivery, cart, user })}
      defaultValues={getCheckoutDefaults(delivery.shops, user, address)}
      captchaSiteKey={turnstileSiteKey}
      submitLabel="Place order"
      submitIcon="arrow-right"
      onSubmit={handlePlaceOrder}
    />
  )
}
