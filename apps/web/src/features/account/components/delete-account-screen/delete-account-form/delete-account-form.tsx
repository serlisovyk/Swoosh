'use client'

import { Form } from '@swoosh/forms'
import { QuestionDialog } from '@/shared/components'
import { useAccountDeletion } from '../../../hooks'
import { DELETE_ACCOUNT_FIELDS } from '../../../constants'

export function DeleteAccountForm() {
  const { isAsking, sendPassword, answer } = useAccountDeletion()

  return (
    <>
      <Form
        aria-label="Delete account"
        fields={DELETE_ACCOUNT_FIELDS}
        submitLabel="Delete account"
        submitIcon="trash"
        onSubmit={sendPassword}
      />
      <QuestionDialog
        title="Delete the account?"
        confirmLabel="Delete"
        cancelLabel="Keep account"
        isOpen={isAsking}
        onConfirm={() => answer(true)}
        onCancel={() => answer(false)}
      />
    </>
  )
}
