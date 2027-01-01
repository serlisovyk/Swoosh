'use client'

import { useConfirmEmailChangeMutation } from '../../queries'
import { CONFIRM_EMAIL_CHANGE_TEXTS } from '../../constants'
import { LinkConfirmation } from '../link-confirmation'

export function ConfirmEmailChange() {
  const { confirmEmailChange, isConfirming } = useConfirmEmailChangeMutation()

  return (
    <LinkConfirmation
      texts={CONFIRM_EMAIL_CHANGE_TEXTS}
      onConfirm={confirmEmailChange}
      isConfirming={isConfirming}
    />
  )
}
