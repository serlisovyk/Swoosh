import Link from 'next/link'
import type { FormItem } from '@swoosh/forms'
import { ROUTES } from '@/shared/config'
import type { LoginInput } from '@/shared/graphql/generated'
import styles from '../styles/form.module.css'

export const LOGIN_FIELDS: FormItem<LoginInput>[] = [
  {
    type: 'email',
    name: 'email',
    label: 'Email',
    autoComplete: 'username',
    placeholder: 'Enter your email',
    required: true,
  },
  {
    type: 'password',
    name: 'password',
    label: 'Password',
    autoComplete: 'current-password',
    placeholder: 'Enter your password',
    required: true,
  },
  {
    type: 'content',
    key: 'recovery',
    content: (
      <Link href={ROUTES.FORGOT_PASSWORD} className={styles.recoveryLink}>
        Forgot password?
      </Link>
    ),
  },
]
