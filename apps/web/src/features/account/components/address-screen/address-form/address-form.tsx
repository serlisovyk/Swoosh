'use client'

import { Form } from '@swoosh/forms'
import { Button } from '@swoosh/ui'
import type { AddressInput } from '@/shared/graphql/generated'
import { useUpdateAddressMutation } from '../../../queries'
import { toAddressInput } from '../../../utils'
import { ADDRESS_FORM_FIELDS } from '../../../constants'
import type { AddressFormProps } from '../../../types'
import styles from '../../../styles/form.module.css'

export function AddressForm({ address, onClose }: AddressFormProps) {
  const { saveAddress } = useUpdateAddressMutation()

  async function handleSave(values: AddressInput) {
    const failure = await saveAddress(toAddressInput(values))

    if (!failure) onClose()

    return failure
  }

  return (
    <div className={styles.widePanel}>
      <Form
        aria-label="Address"
        fields={ADDRESS_FORM_FIELDS}
        defaultValues={address}
        submitLabel="Save"
        submitIcon="arrow-right"
        onSubmit={handleSave}
      />
      <Button variant="outline" onClick={onClose}>
        Cancel
      </Button>
    </div>
  )
}
