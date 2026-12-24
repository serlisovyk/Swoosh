'use client'

import { IconButton } from '@ui/components/icon-button'
import { useModal } from '@ui/hooks'
import { CLOSE_LABEL } from '@ui/constants'
import type { DrawerProps } from '@ui/types'
import styles from './drawer.module.css'

export function Drawer({
  'aria-label': label,
  isOpen,
  onClose,
  children,
}: DrawerProps) {
  const { dialogRef, handleClose, handleCloseClick } = useModal(isOpen, onClose)

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      className={styles.drawer}
      aria-label={label}
      onClose={handleClose}
    >
      <IconButton
        icon="x"
        aria-label={CLOSE_LABEL}
        className={styles.close}
        onClick={handleCloseClick}
      />
      <div className={styles.content}>{children}</div>
    </dialog>
  )
}
