import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { AppLink } from '@/shared/components'
import type { LoginInput } from '@/shared/graphql/generated'
import styles from '../styles/login-form.module.css'

export function createLoginFields(webUrl: string): FormItem<LoginInput>[] {
  return [
    {
      type: FIELD_TYPE.EMAIL,
      name: 'email',
      label: 'Email',
      autoComplete: 'username',
      placeholder: 'Enter your email',
      required: true,
    },
    {
      type: FIELD_TYPE.PASSWORD,
      name: 'password',
      label: 'Password',
      autoComplete: 'current-password',
      placeholder: 'Enter your password',
      required: true,
    },
    {
      type: FIELD_TYPE.CONTENT,
      key: 'recovery',
      content: (
        <AppLink
          href={`${webUrl}/forgot-password`}
          className={styles.recoveryLink}
        >
          Forgot password?
        </AppLink>
      ),
    },
  ]
}
