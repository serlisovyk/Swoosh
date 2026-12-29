import { Button, useOpen } from '@swoosh/ui'
import { ConfirmDialog } from '@/shared/components'
import { useLeadRemoval } from '../../../../../hooks'
import { LEAD_KINDS } from '../../../../../constants'
import type { LeadPartProps } from '../../../../../types'

export function LeadRemoval({ kind, lead }: LeadPartProps) {
  const { isOpen, open, close } = useOpen()
  const { isSending, remove } = useLeadRemoval({ kind, lead })

  const { noun } = LEAD_KINDS[kind]

  function handleCloseRequest() {
    if (!isSending) close()
  }

  async function handleConfirm() {
    await remove()
    close()
  }

  return (
    <>
      <Button variant="outline" onClick={open}>
        Delete
      </Button>
      <ConfirmDialog
        title={`Delete this ${noun}?`}
        warning="The name, the contacts, the message and the note are removed."
        confirmLabel="Delete"
        isOpen={isOpen}
        isSending={isSending}
        onClose={close}
        onCloseRequest={handleCloseRequest}
        onConfirm={handleConfirm}
      />
    </>
  )
}
