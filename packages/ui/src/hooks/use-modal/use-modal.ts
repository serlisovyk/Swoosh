import { useEffect, useRef, type SyntheticEvent } from 'react'
import { saveScrollbarWidth } from '@ui/utils'

export function useModal(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (!isOpen) {
      dialog.close()

      return
    }

    if (dialog.open) return

    saveScrollbarWidth()
    dialog.showModal()
  }, [isOpen])

  const handleClose = (event: SyntheticEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget && isOpen) onClose()
  }

  const handleCloseClick = () => dialogRef.current?.close()

  return { dialogRef, handleClose, handleCloseClick }
}
