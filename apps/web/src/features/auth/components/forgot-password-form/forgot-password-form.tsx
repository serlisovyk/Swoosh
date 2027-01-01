'use client'

import { Form } from '@swoosh/forms'
import type { RequestPasswordResetInput } from '@/shared/graphql/generated'
import { useVisitFlag } from '@/shared/hooks'
import { useRequestPasswordResetMutation } from '../../queries'
import { FORGOT_PASSWORD_FIELDS, RESET_LETTER_SENT } from '../../constants'
import { PanelNotice } from '../panel-notice'
import styles from '../../styles/form.module.css'

export function ForgotPasswordForm() {
  const { requestPasswordReset } = useRequestPasswordResetMutation()

  const [isSent, setIsSent] = useVisitFlag()

  async function handleSendLink(input: RequestPasswordResetInput) {
    const failure = await requestPasswordReset(input)

    if (!failure) setIsSent(true)

    return failure
  }

  if (isSent) return <PanelNotice {...RESET_LETTER_SENT} />

  return (
    <Form
      className={styles.form}
      fields={FORGOT_PASSWORD_FIELDS}
      submitLabel="Reset password"
      submitIcon="arrow-right"
      onSubmit={handleSendLink}
    />
  )
}
