import { Icon } from '@ui/components/icon'
import { Spinner } from '@ui/components/spinner'
import { joinClassNames } from '@ui/utils'
import type { ButtonContentProps } from '@ui/types'
import styles from '../button.module.css'

export function ButtonContent({
  icon,
  isLoading = false,
  children,
}: ButtonContentProps) {
  const isTextReplaced = isLoading && !icon

  const labelClassName = joinClassNames(
    styles.label,
    isTextReplaced ? styles.replaced : undefined,
  )

  return (
    <>
      <span className={labelClassName}>{children}</span>
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {isLoading && <Spinner />}
          {!isLoading && <Icon name={icon} />}
        </span>
      )}
      {isTextReplaced && (
        <span className={styles.overlay} aria-hidden="true">
          <Spinner />
        </span>
      )}
    </>
  )
}
