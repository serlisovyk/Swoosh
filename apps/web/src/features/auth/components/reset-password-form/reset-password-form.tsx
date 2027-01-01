'use client'

import { Form } from '@swoosh/forms'
import { useResetPasswordForm } from '../../hooks'
import {
  PASSWORD_CHANGED,
  RESET_DEAD_LINK,
  RESET_PASSWORD_FIELDS,
} from '../../constants'
import { PanelNotice } from '../panel-notice'
import styles from '../../styles/form.module.css'

export function ResetPasswordForm() {
  const { isChanged, isDeadLink, changePassword } = useResetPasswordForm()

  if (isChanged) return <PanelNotice {...PASSWORD_CHANGED} />

  if (isDeadLink) return <PanelNotice {...RESET_DEAD_LINK} />

  return (
    <Form
      className={styles.form}
      fields={RESET_PASSWORD_FIELDS}
      submitLabel="Change password"
      submitIcon="arrow-right"
      onSubmit={changePassword}
    />
  )
}
