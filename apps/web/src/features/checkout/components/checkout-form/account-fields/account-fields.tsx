'use client'

import { useState, type ChangeEvent } from 'react'
import { Checkbox, PasswordInput } from '@swoosh/ui'
import type { FieldsProps } from '../../../types'
import styles from './account-fields.module.css'

export function AccountFields({ values, fieldMessages }: FieldsProps) {
  const [isOpen, setIsOpen] = useState(false)

  function showPasswordField(event: ChangeEvent<HTMLInputElement>) {
    setIsOpen(event.currentTarget.checked)
  }

  return (
    <div className={styles.account}>
      <Checkbox
        label="Create an account"
        name="createAccount"
        defaultChecked={values.createAccount === 'on'}
        onChange={showPasswordField}
      />
      {isOpen && (
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="Come up with a password"
          required
          error={fieldMessages.password}
        />
      )}
    </div>
  )
}
