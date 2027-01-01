'use client'

import { FormFailure } from '@swoosh/forms'
import { Button } from '@swoosh/ui'
import { useLinkConfirmation } from '../../hooks'
import type { LinkConfirmationProps } from '../../types'
import { AuthSkeleton } from '../auth-skeleton'
import { PanelNotice } from '../panel-notice'
import styles from './link-confirmation.module.css'

export function LinkConfirmation({
  texts,
  onConfirm,
  isConfirming,
}: LinkConfirmationProps) {
  const {
    isDone,
    isDeadLink,
    isTaken,
    isLoading,
    isGuest,
    signInAddress,
    failure,
    confirmLink,
  } = useLinkConfirmation(onConfirm)

  if (isDone) return <PanelNotice {...texts.DONE} />

  if (isDeadLink) return <PanelNotice {...texts.DEAD_LINK} />

  if (isTaken && texts.TAKEN) return <PanelNotice {...texts.TAKEN} />

  if (isLoading) return <AuthSkeleton />

  if (isGuest) {
    return (
      <PanelNotice
        text={texts.GUEST}
        link={{ href: signInAddress, label: 'Sign in' }}
      />
    )
  }

  return (
    <div className={styles.confirmation}>
      <p>{texts.INTRO}</p>
      {failure && <FormFailure>{failure.message}</FormFailure>}
      <Button
        icon="arrow-right"
        isLoading={isConfirming}
        onClick={() => void confirmLink()}
      >
        {texts.BUTTON}
      </Button>
    </div>
  )
}
