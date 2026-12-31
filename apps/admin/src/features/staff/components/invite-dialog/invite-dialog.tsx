import { Form } from '@swoosh/forms'
import { Dialog } from '@swoosh/ui'
import { useInviteSave, useTakenAccount } from '../../hooks'
import { createInviteFields } from '../../utils'
import { NEW_INVITATION } from '../../constants'
import type { InviteDialogProps } from '../../types'

export function InviteDialog({
  isOpen,
  reload,
  onClose,
  onFound,
}: InviteDialogProps) {
  const { save, forget, takenEmail, isSaving } = useInviteSave({
    reload,
    onSaved: handleClose,
  })

  const { showAccount, isSearching } = useTakenAccount({
    onClose: handleClose,
    onFound,
  })

  function handleClose() {
    forget()
    onClose()
  }

  function handleCloseRequest() {
    if (!isSaving && !isSearching) handleClose()
  }

  return (
    <Dialog
      title="Invite a person"
      isOpen={isOpen}
      onClose={handleClose}
      onCloseRequest={handleCloseRequest}
    >
      {isOpen && (
        <Form
          fields={createInviteFields({
            takenEmail,
            isSearching,
            onChangeRole: showAccount,
          })}
          defaultValues={NEW_INVITATION}
          submitLabel="Send invitation"
          onSubmit={save}
        />
      )}
    </Dialog>
  )
}
