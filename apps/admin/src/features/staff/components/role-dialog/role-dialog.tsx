import { Form } from '@swoosh/forms'
import { Dialog } from '@swoosh/ui'
import { useUserId } from '@/shared/session'
import { useRoleSave } from '../../hooks'
import { createRoleFields, toPersonName } from '../../utils'
import type { RoleDialogProps } from '../../types'

export function RoleDialog({
  target,
  isOpen,
  rows,
  reload,
  onClose,
}: RoleDialogProps) {
  const userId = useUserId()

  const { account, role } = target

  const { save, isSaving } = useRoleSave({
    account,
    rows,
    reload,
    onSaved: onClose,
  })

  const name = toPersonName(account)
  const isOwn = account.id === userId

  function handleCloseRequest() {
    if (!isSaving) onClose()
  }

  return (
    <Dialog
      title={`Change the role of ${name}`}
      isOpen={isOpen}
      onClose={onClose}
      onCloseRequest={handleCloseRequest}
    >
      {isOpen && (
        <Form
          fields={createRoleFields({ name, isOwn })}
          defaultValues={{ role }}
          submitLabel="Change role"
          onSubmit={save}
        />
      )}
    </Dialog>
  )
}
