'use client'

import { useSyncExternalStore, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { useToastFocus, useToastHost } from '@ui/hooks'
import { dismissToast, getToasts, subscribeToasts } from '@ui/utils'
import { ToastAnnouncer } from './toast-announcer'
import { ToastCard } from './toast-card'
import styles from './toaster.module.css'

export function Toaster() {
  const messages = useSyncExternalStore(subscribeToasts, getToasts, getToasts)
  const host = useToastHost()
  const { handleFocus, moveFocus } = useToastFocus()

  function handleClose(id: number, event: MouseEvent<HTMLButtonElement>) {
    const isPressedByKey = event.detail === 0

    if (isPressedByKey) {
      moveFocus(event.currentTarget)
    }

    dismissToast(id)
  }

  if (!host) return null

  const isInPage = host === document.body

  return (
    <>
      {createPortal(
        <ToastAnnouncer messages={isInPage ? messages : []} />,
        document.body,
      )}
      {createPortal(
        <div
          ref={(element) => element?.showPopover()}
          popover="manual"
          className={styles.toaster}
          onFocus={handleFocus}
        >
          {!isInPage && <ToastAnnouncer messages={messages} />}
          {messages.length > 0 && (
            <section aria-label="Notifications">
              <ul className={styles.list}>
                {messages.map((message) => (
                  <ToastCard
                    key={message.id}
                    message={message}
                    onClose={handleClose}
                  />
                ))}
              </ul>
            </section>
          )}
        </div>,
        host,
      )}
    </>
  )
}
