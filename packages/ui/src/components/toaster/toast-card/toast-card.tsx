import { useEffect, useState } from 'react'
import { Icon } from '@ui/components/icon'
import { IconButton } from '@ui/components/icon-button'
import { useDocumentHidden } from '@ui/hooks'
import { dismissToast, joinClassNames } from '@ui/utils'
import { CLOSE_LABEL, SUCCESS_DURATION, TOAST_TYPE } from '@ui/constants'
import type { ToastCardProps } from '@ui/types'
import styles from '../toaster.module.css'

export function ToastCard({ message, onClose }: ToastCardProps) {
  const { id, type, text } = message

  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  const isDocumentHidden = useDocumentHidden()
  const isError = type === TOAST_TYPE.ERROR
  const isHeld = isError || isHovered || isFocused || isDocumentHidden

  useEffect(() => {
    if (isHeld) return

    const timer = setTimeout(() => dismissToast(id), SUCCESS_DURATION)

    return () => clearTimeout(timer)
  }, [id, isHeld])

  return (
    <li>
      <div
        className={styles.card}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      >
        <span className={joinClassNames(styles.mark, styles[type])}>
          <Icon name={isError ? 'circle-alert' : 'check'} />
        </span>
        <p className={styles.text}>{text}</p>
        <IconButton
          icon="x"
          aria-label={CLOSE_LABEL}
          className={styles.close}
          onClick={(event) => onClose(id, event)}
        />
      </div>
    </li>
  )
}
