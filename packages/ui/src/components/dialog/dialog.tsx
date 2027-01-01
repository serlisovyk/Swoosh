'use client'

import { useId, type KeyboardEvent, type SyntheticEvent } from 'react'
import { Heading } from '@ui/components/heading'
import { IconButton } from '@ui/components/icon-button'
import { useModal } from '@ui/hooks'
import { joinClassNames } from '@ui/utils'
import { CLOSE_LABEL } from '@ui/constants'
import type { DialogProps } from '@ui/types'
import styles from './dialog.module.css'

export function Dialog({
  title,
  isWide = false,
  isFullScreenOnPhone = false,
  isOpen,
  onClose,
  onCloseRequest,
  children,
}: DialogProps) {
  const titleId = useId()
  const { dialogRef, handleClose, handleCloseClick } = useModal(isOpen, onClose)

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (!onCloseRequest || event.key !== 'Escape') return

    const isOwn =
      event.target instanceof Element &&
      event.target.closest('dialog') === event.currentTarget

    if (event.defaultPrevented || !isOwn) return

    event.preventDefault()
    onCloseRequest()
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    if (!onCloseRequest || event.target !== event.currentTarget) return

    event.preventDefault()
    onCloseRequest()
  }

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      className={joinClassNames(
        styles.dialog,
        isWide ? styles.wide : undefined,
        isFullScreenOnPhone ? styles.fullScreenOnPhone : undefined,
      )}
      aria-labelledby={titleId}
      onClose={handleClose}
      onCancel={handleCancel}
      onKeyDown={handleKeyDown}
    >
      <IconButton
        icon="x"
        aria-label={CLOSE_LABEL}
        className={styles.close}
        onClick={onCloseRequest ?? handleCloseClick}
      />
      <div className={styles.box}>
        <Heading level={2} id={titleId} className={styles.title}>
          {title}
        </Heading>
        <div className={styles.body}>{children}</div>
      </div>
    </dialog>
  )
}
