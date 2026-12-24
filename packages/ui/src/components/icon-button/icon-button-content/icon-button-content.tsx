import { Icon } from '@ui/components/icon'
import { MAX_SHOWN_COUNT } from '@ui/constants'
import type { IconButtonContentProps } from '@ui/types'
import styles from '../icon-button.module.css'

export function IconButtonContent({ icon, count }: IconButtonContentProps) {
  const shownCount = count > MAX_SHOWN_COUNT ? `${MAX_SHOWN_COUNT}+` : count

  return (
    <>
      <Icon name={icon} />
      {count > 0 && (
        <span className={styles.counter} aria-hidden>
          {shownCount}
        </span>
      )}
    </>
  )
}
