'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Form } from '@swoosh/forms'
import { readPublicEnv, ROUTES } from '@/shared/config'
import { useResetPasswordMutation } from '../../queries'
import {
  LINK_TOKEN_PARAMETER,
  PASSWORD_CHANGED,
  RESET_DEAD_LINK,
  RESET_PASSWORD_FIELDS,
} from '../../constants'
import type { NewPasswordValues } from '../../types'
import { PanelNotice } from '../panel-notice'
import styles from '../../styles/form.module.css'

export function ResetPasswordForm() {
  const { resetPassword } = useResetPasswordMutation()
  const { turnstileSiteKey } = readPublicEnv()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [isChanged, setIsChanged] = useState(false)
  const [isRefused, setIsRefused] = useState(false)

  const token = searchParams.get(LINK_TOKEN_PARAMETER) ?? ''

  async function changePassword(
    values: NewPasswordValues,
    captchaToken: string,
  ) {
    const { password } = values

    const failure = await resetPassword({ token, password }, captchaToken)

    if (failure) {
      setIsRefused(Boolean(failure.fields?.token))

      return failure
    }

    setIsChanged(true)
    router.replace(ROUTES.RESET_PASSWORD, { scroll: false })
  }

  if (isChanged) return <PanelNotice {...PASSWORD_CHANGED} />

  if (!token || isRefused) return <PanelNotice {...RESET_DEAD_LINK} />

  return (
    <Form
      className={styles.form}
      fields={RESET_PASSWORD_FIELDS}
      captchaSiteKey={turnstileSiteKey}
      submitLabel="Change password"
      submitIcon="arrow-right"
      onSubmit={changePassword}
    />
  )
}
