'use client'

import { Button } from '@swoosh/ui'
import { useRequestEmailConfirmationMutation } from '../../queries'
import type { EmailNoticeProps } from '../../types'
import styles from './email-notice.module.css'

export function EmailNotice({
  text = 'Your email is not confirmed yet.',
}: EmailNoticeProps) {
  const { requestEmailConfirmation, isRequesting } =
    useRequestEmailConfirmationMutation()

  return (
    <div className={styles.notice}>
      <p className={styles.text}>{text}</p>
      <Button
        variant="outline"
        isLoading={isRequesting}
        onClick={() => void requestEmailConfirmation()}
      >
        Send the letter again
      </Button>
    </div>
  )
}
