import { Dialog } from '@swoosh/ui'
import type { PhotoDialogProps } from '../../types'
import { PhotoForm } from './photo-form'

export function PhotoDialog({ dialog }: PhotoDialogProps) {
  const { isOpen, close, cancel } = dialog

  return (
    <Dialog
      title="Add a photo"
      isOpen={isOpen}
      onClose={close}
      onCloseRequest={cancel}
    >
      {isOpen && <PhotoForm dialog={dialog} />}
    </Dialog>
  )
}
