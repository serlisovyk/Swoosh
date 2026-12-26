'use client'

import { Button } from '@swoosh/ui'
import { useRequestEmailConfirmationMutation } from '../../../queries'
import styles from './email-notice.module.css'

export function EmailNotice() {
  const { requestEmailConfirmation, isRequesting } =
    useRequestEmailConfirmationMutation()

  return (
    <div className={styles.notice}>
      <p className={styles.text}>Your email is not confirmed yet.</p>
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
