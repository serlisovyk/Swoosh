import { Input } from '@swoosh/ui'
import type { AddressFieldsProps } from '../../types'
import styles from './address-fields.module.css'

export function AddressFields({ values, messages }: AddressFieldsProps) {
  const { company, region, city, street, postalCode, house } = values

  return (
    <div className={styles.fields}>
      <Input
        className={styles.wide}
        label="Company"
        name="company"
        autoComplete="organization"
        placeholder="Enter the name of your company"
        defaultValue={company ?? ''}
        error={messages.company}
      />
      <Input
        label="Region"
        name="region"
        autoComplete="address-level1"
        placeholder="Region"
        defaultValue={region ?? ''}
        error={messages.region}
      />
      <Input
        label="City"
        name="city"
        autoComplete="address-level2"
        placeholder="Enter your city"
        defaultValue={city ?? ''}
        error={messages.city}
      />
      <Input
        className={styles.wide}
        label="Street"
        name="street"
        autoComplete="address-line1"
        placeholder="Enter your street"
        defaultValue={street ?? ''}
        error={messages.street}
      />
      <Input
        label="Postal code"
        name="postalCode"
        autoComplete="postal-code"
        placeholder="Enter your postal code"
        defaultValue={postalCode ?? ''}
        error={messages.postalCode}
      />
      <Input
        label="House, apartment"
        name="house"
        autoComplete="address-line2"
        placeholder="For example 37/2"
        defaultValue={house ?? ''}
        error={messages.house}
      />
    </div>
  )
}
