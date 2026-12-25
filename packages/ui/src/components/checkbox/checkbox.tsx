import { useId } from 'react'
import { FieldError } from '@ui/components/field-error'
import { RequiredMark } from '@ui/components/required-mark'
import { getControlAria, joinClassNames } from '@ui/utils'
import { CONTROL_SIZE } from '@ui/constants'
import type { CheckboxProps } from '@ui/types'
import styles from './checkbox.module.css'

export function Checkbox({
  label,
  error,
  size = CONTROL_SIZE.medium,
  className,
  ...inputProps
}: CheckboxProps) {
  const generatedId = useId()
  const inputId = inputProps.id ?? generatedId

  return (
    <div className={joinClassNames(styles.checkbox, styles[size], className)}>
      <div className={styles.row}>
        <input
          {...inputProps}
          {...getControlAria(inputId, error, inputProps)}
          id={inputId}
          type="checkbox"
          className={styles.box}
        />
        <label htmlFor={inputId} className={styles.label}>
          {label}
          {inputProps.required && <RequiredMark />}
        </label>
      </div>
      {error && <FieldError inputId={inputId}>{error}</FieldError>}
    </div>
  )
}
