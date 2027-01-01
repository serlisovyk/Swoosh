'use client'

import { useConfirmEmailMutation } from '../../queries'
import { CONFIRM_EMAIL_TEXTS } from '../../constants'
import { LinkConfirmation } from '../link-confirmation'

export function ConfirmEmail() {
  const { confirmEmail, isConfirming } = useConfirmEmailMutation()

  return (
    <LinkConfirmation
      texts={CONFIRM_EMAIL_TEXTS}
      onConfirm={confirmEmail}
      isConfirming={isConfirming}
    />
  )
}
