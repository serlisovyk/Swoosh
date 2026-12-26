import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import type { RequestPasswordResetInput } from '@/shared/graphql/generated'
import styles from '../styles/form.module.css'

export const FORGOT_PASSWORD_FIELDS: FormItem<RequestPasswordResetInput>[] = [
  {
    type: FIELD_TYPE.CONTENT,
    key: 'intro',
    content: (
      <p className={styles.intro}>
        <strong>Forgot your password?</strong> Enter your email and we will send
        you a link to set a new one.
      </p>
    ),
  },
  {
    type: FIELD_TYPE.EMAIL,
    name: 'email',
    label: 'Email',
    autoComplete: 'username',
    placeholder: 'Enter your email',
    required: true,
  },
]
