'use client'

import { Form } from '@swoosh/forms'
import type { RequestEmailChangeInput } from '@/shared/graphql/generated'
import { useSession } from '@/shared/session'
import { useRequestEmailChangeMutation } from '../../../queries'
import { EMAIL_CHANGE_FIELDS } from '../../../constants'
import styles from '../../../styles/form.module.css'

export function EmailChangeForm() {
  const { user } = useSession()
  const { requestEmailChange } = useRequestEmailChangeMutation()

  function handleSendEmail(values: RequestEmailChangeInput) {
    const { email, currentPassword } = values

    return requestEmailChange({ email: email.trim(), currentPassword })
  }

  if (!user) return

  return (
    <>
      <p className={styles.text}>Your email is {user.email}.</p>
      <Form
        aria-label="Change email"
        fields={EMAIL_CHANGE_FIELDS}
        submitLabel="Change email"
        submitIcon="arrow-right"
        onSubmit={handleSendEmail}
      />
    </>
  )
}
