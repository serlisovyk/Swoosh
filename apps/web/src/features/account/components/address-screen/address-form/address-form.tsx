'use client'

import { Button } from '@swoosh/ui'
import { FormFailure, useForm, type FormValues } from '@/shared/forms'
import { useUpdateAddressMutation } from '../../../queries'
import { checkAddressForm } from '../../../validation'
import { toAddressInput } from '../../../utils'
import { ADDRESS_MESSAGES } from '../../../constants'
import type { AddressFormProps } from '../../../types'
import { AddressFields } from '../../address-fields'
import styles from '../../../styles/form.module.css'

export function AddressForm({ address, onClose }: AddressFormProps) {
  const { saveAddress } = useUpdateAddressMutation()

  const {
    formRef,
    formAction,
    isSending,
    values,
    fieldMessages,
    failureMessage,
  } = useForm({
    messages: ADDRESS_MESSAGES,
    check: checkAddressForm,
    send: sendValues,
  })

  async function sendValues(formValues: FormValues) {
    const failure = await saveAddress(toAddressInput(formValues))

    if (!failure) onClose()

    return failure
  }

  const fieldValues = { ...address, ...values }

  return (
    <div className={styles.widePanel}>
      <form
        ref={formRef}
        action={formAction}
        className={styles.form}
        aria-label="Address"
        noValidate
      >
        <AddressFields values={fieldValues} messages={fieldMessages} />
        {failureMessage && <FormFailure>{failureMessage}</FormFailure>}
        <Button type="submit" icon="arrow-right" isLoading={isSending}>
          Save
        </Button>
      </form>
      <Button variant="outline" onClick={onClose}>
        Cancel
      </Button>
    </div>
  )
}
