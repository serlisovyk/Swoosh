import { FieldError } from '@ui/components/field-error'
import { RequiredMark } from '@ui/components/required-mark'
import { joinClassNames } from '@ui/utils'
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
  const labelClassName = variant === 'dark' ? styles.hiddenLabel : styles.label

  return (
    <div className={joinClassNames(styles.field, styles[variant], className)}>
      <label htmlFor={inputId} className={labelClassName}>
        {label}
        {isRequired && <RequiredMark />}
      </label>
      {children}
      {error && <FieldError inputId={inputId}>{error}</FieldError>}
    </div>
  )
}
