'use client'

import { Form } from '@swoosh/forms'
import type { IndividualOrderInput } from '@/shared/graphql/generated'
import { useSession } from '@/shared/session'
import { useCreateCustomOrderMutation } from '../../../queries'
import { CUSTOM_ORDER_FIELDS } from '../../../constants'
import type { CustomOrderFormProps } from '../../../types'
import styles from './custom-order-form.module.css'

export function CustomOrderForm({ onSent }: CustomOrderFormProps) {
  const { user } = useSession()
  const { createCustomOrder } = useCreateCustomOrderMutation()

  const defaultValues = {
    name: user?.name ?? '',
    phone: user?.phone ?? '',
    email: user?.email ?? '',
  }

  async function sendOrder(values: IndividualOrderInput) {
    const message = values.message ?? ''

    const input = { ...values, message: message.trim() || null }

    const failure = await createCustomOrder(input)

    if (!failure) onSent()

    return failure
  }

  return (
    <Form
      className={styles.form}
      fields={CUSTOM_ORDER_FIELDS}
      defaultValues={defaultValues}
      submitLabel="Send"
      submitIcon="arrow-right"
      submitVariant="orange"
      submitClassName={styles.button}
      onSubmit={sendOrder}
    />
  )
}
