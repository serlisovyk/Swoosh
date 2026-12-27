import { useEffect, useRef, type SyntheticEvent } from 'react'
import { saveScrollbarWidth } from '@ui/utils'

export function useModal(isOpen: boolean, onClose: () => void) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog || !isOpen) return

    saveScrollbarWidth()
    dialog.showModal()

    return () => dialog.close()
  }, [isOpen])

  const handleClose = ({
    target,
    currentTarget: dialog,
  }: SyntheticEvent<HTMLDialogElement>) => {
    if (target === dialog && !dialog.open && isOpen) onClose()
  }

  const handleCloseClick = () => dialogRef.current?.close()

  return { dialogRef, handleClose, handleCloseClick }
}
