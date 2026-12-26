'use client'

import { Form } from '@swoosh/forms'
import { readPublicEnv } from '@/shared/config'
import { useLoginMutation } from '../../queries'
import { LOGIN_FIELDS } from '../../constants'
import styles from '../../styles/form.module.css'

export function LoginForm() {
  const { login } = useLoginMutation()
  const { turnstileSiteKey } = readPublicEnv()

  return (
    <Form
      className={styles.form}
      fields={LOGIN_FIELDS}
      captchaSiteKey={turnstileSiteKey}
      submitLabel="Sign in to account"
      submitIcon="arrow-right"
      onSubmit={login}
    />
  )
}
