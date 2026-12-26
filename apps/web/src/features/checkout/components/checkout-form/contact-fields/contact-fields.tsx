import { Input, PhoneInput } from '@swoosh/ui'
import { splitFullName } from '../../../utils'
import type { ContactFieldsProps } from '../../../types'
import styles from './contact-fields.module.css'

export function ContactFields({
  user,
  values,
  fieldMessages,
}: ContactFieldsProps) {
  const accountName = splitFullName(user?.name ?? '')

  const {
    firstName = accountName.firstName,
    lastName = accountName.lastName,
    email = user?.email,
    phone = user?.phone ?? '',
  } = values

  return (
    <div className={styles.contacts}>
      <Input
        label="First name"
        name="firstName"
        autoComplete="given-name"
        placeholder="Your first name"
        required
        defaultValue={firstName}
        error={fieldMessages.firstName}
      />
      <Input
        label="Last name"
        name="lastName"
        autoComplete="family-name"
        placeholder="Your last name"
        required
        defaultValue={lastName}
        error={fieldMessages.lastName}
      />
      <Input
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="Your email address"
        required
        defaultValue={email}
        error={fieldMessages.email}
      />
      <PhoneInput
        label="Phone"
        name="phone"
        placeholder="Digits only"
        required
        defaultValue={phone}
        error={fieldMessages.phone}
      />
    </div>
  )
}
