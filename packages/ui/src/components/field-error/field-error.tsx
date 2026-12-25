import { getErrorId } from '@ui/utils'
import type { FieldErrorProps } from '@ui/types'
import styles from './field-error.module.css'

export function FieldError({ inputId, children }: FieldErrorProps) {
  return (
    <p id={getErrorId(inputId)} className={styles.error} role="alert">
      {children}
    </p>
  )
}
