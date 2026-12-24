'use client'

import { useId } from 'react'
import { IconButton } from '@ui/components/icon-button'
import { useModal } from '@ui/hooks'
import { joinClassNames } from '@ui/utils'
import { CLOSE_LABEL } from '@ui/constants'
import type { DialogProps } from '@ui/types'
import styles from './dialog.module.css'

export function Dialog({
  title,
  isWide = false,
  isOpen,
  onClose,
  children,
}: DialogProps) {
  const titleId = useId()
  const { dialogRef, handleClose, handleCloseClick } = useModal(isOpen, onClose)

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      className={joinClassNames(
        styles.dialog,
        isWide ? styles.wide : undefined,
      )}
      aria-labelledby={titleId}
      onClose={handleClose}
    >
      <IconButton
        icon="x"
        aria-label={CLOSE_LABEL}
        className={styles.close}
        onClick={handleCloseClick}
      />
      <div className={styles.box}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>
  )
}
