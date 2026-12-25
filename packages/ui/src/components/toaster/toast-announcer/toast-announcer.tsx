import { TOAST_TYPE } from '@ui/constants'
import type { ToastAnnouncerProps } from '@ui/types'
import styles from '../toaster.module.css'

export function ToastAnnouncer({ messages }: ToastAnnouncerProps) {
  const successes = messages.filter(({ type }) => type === TOAST_TYPE.SUCCESS)
  const errors = messages.filter(({ type }) => type === TOAST_TYPE.ERROR)

  return (
    <>
      <output aria-atomic="false" className={styles.announcer}>
        {successes.map(({ id, text }) => (
          <span key={id}>{text}</span>
        ))}
      </output>
      <div role="alert" aria-atomic="false" className={styles.announcer}>
        {errors.map(({ id, text }) => (
          <span key={id}>{text}</span>
        ))}
      </div>
    </>
  )
}
