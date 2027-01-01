'use client'

import { Form } from '@swoosh/forms'
import { readPublicEnv } from '@/shared/config'
import { useRegisterMutation } from '../../queries'
import { REGISTER_FIELDS } from '../../constants'
import type { RegisterValues } from '../../types'
import styles from '../../styles/form.module.css'

export function RegisterForm() {
  const { register } = useRegisterMutation()
  const { turnstileSiteKey } = readPublicEnv()

  function handleCreateAccount(values: RegisterValues, captchaToken: string) {
    const { email, password, name, phone } = values

    const input = {
      email,
      password,
      name: name.trim() || null,
      phone: phone || null,
    }

    return register(input, captchaToken)
  }

  return (
    <Form
      className={styles.form}
      fields={REGISTER_FIELDS}
      captchaSiteKey={turnstileSiteKey}
      submitLabel="Create account"
      submitIcon="arrow-right"
      onSubmit={handleCreateAccount}
    />
  )
}
