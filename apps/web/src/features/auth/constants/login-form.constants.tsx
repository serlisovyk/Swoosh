import Link from 'next/link'
import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { ROUTES } from '@/shared/config'
import type { LoginInput } from '@/shared/graphql/generated'
import styles from '../styles/form.module.css'

export const LOGIN_FIELDS: FormItem<LoginInput>[] = [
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
      <Link href={ROUTES.FORGOT_PASSWORD} className={styles.recoveryLink}>
        Forgot password?
      </Link>
    ),
  },
]
