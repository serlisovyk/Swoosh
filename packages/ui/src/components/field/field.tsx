import { getErrorId, joinClassNames } from '@ui/utils'
import type { FieldProps } from '@ui/types'
import styles from './field.module.css'

export function Field({
  inputId,
  label,
  error,
  variant = 'box',
  isRequired = false,
  className,
  children,
}: FieldProps) {
  return (
    <div className={joinClassNames(styles.field, styles[variant], className)}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
        {isRequired && (
          <span className={styles.mark} aria-hidden="true">
            {' *'}
          </span>
        )}
      </label>
      {children}
      {error && (
        <p id={getErrorId(inputId)} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
