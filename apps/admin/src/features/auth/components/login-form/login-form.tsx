import { Form } from '@swoosh/forms'
import { readEnv } from '@/shared/config'
import { useLoginMutation } from '../../queries'
import { createLoginFields } from '../../utils'
import styles from '../../styles/login-form.module.css'

export function LoginForm() {
  const { login } = useLoginMutation()
  const { webUrl, turnstileSiteKey } = readEnv()

  return (
    <Form
      className={styles.form}
      fields={createLoginFields(webUrl)}
      captchaSiteKey={turnstileSiteKey}
      submitLabel="Sign in"
      submitIcon="arrow-right"
      onSubmit={login}
    />
  )
}
