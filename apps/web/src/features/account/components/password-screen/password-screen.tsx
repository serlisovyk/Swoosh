import { Heading } from '@swoosh/ui'
import { PasswordForm } from './password-form'
import styles from '../../styles/form.module.css'

export function PasswordScreen() {
  return (
    <div className={styles.screen}>
      <Heading level={2}>Change password</Heading>
      <div className={styles.panel}>
        <PasswordForm />
      </div>
    </div>
  )
}
