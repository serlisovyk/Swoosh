import { Icon } from '@ui/components/icon'
import type { ButtonContentProps } from '@ui/types'
import styles from '../button.module.css'

export function ButtonContent({ icon, children }: ButtonContentProps) {
  return (
    <>
      <span className={styles.label}>{children}</span>
      {icon && (
        <span className={styles.icon}>
          <Icon name={icon} />
        </span>
      )}
    </>
  )
}
