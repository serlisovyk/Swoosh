'use client'

import { useLayoutEffect, useState } from 'react'
import { Form } from '@swoosh/forms'
import { readPublicEnv } from '@/shared/config'
import type { RequestPasswordResetInput } from '@/shared/graphql/generated'
import { useRequestPasswordResetMutation } from '../../queries'
import { FORGOT_PASSWORD_FIELDS, RESET_LETTER_SENT } from '../../constants'
import { PanelNotice } from '../panel-notice'
import styles from '../../styles/form.module.css'

export function ForgotPasswordForm() {
  const { requestPasswordReset } = useRequestPasswordResetMutation()
  const { turnstileSiteKey } = readPublicEnv()

  const [isSent, setIsSent] = useState(false)

  useLayoutEffect(() => () => setIsSent(false), [])

  async function sendLink(
    input: RequestPasswordResetInput,
    captchaToken: string,
  ) {
    const failure = await requestPasswordReset(input, captchaToken)

    if (!failure) setIsSent(true)

    return failure
  }

  if (isSent) return <PanelNotice {...RESET_LETTER_SENT} />

  return (
    <Form
      className={styles.form}
      fields={FORGOT_PASSWORD_FIELDS}
      captchaSiteKey={turnstileSiteKey}
      submitLabel="Reset password"
      submitIcon="arrow-right"
      onSubmit={sendLink}
    />
  )
}
