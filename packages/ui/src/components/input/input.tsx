import { useId } from 'react'
import { Field } from '@ui/components/field'
import {
  getControlAria,
  getControlPlaceholder,
  joinClassNames,
} from '@ui/utils'
import type { InputProps } from '@ui/types'
import styles from './input.module.css'

export function Input({
  label,
  error,
  variant = 'box',
  action,
  hint,
  className,
  ...inputProps
}: InputProps) {
  const generatedId = useId()
  const inputId = inputProps.id ?? generatedId
  const hintId = `${inputId}-hint`

  const describedBy = joinClassNames(
    inputProps['aria-describedby'],
    hint ? hintId : undefined,
  )

  const placeholder = getControlPlaceholder(variant, inputProps.placeholder)

  return (
    <Field
      inputId={inputId}
      label={label}
      error={error}
      variant={variant}
      isRequired={inputProps.required}
      className={joinClassNames(
        action ? styles.fieldWithAction : undefined,
        className,
      )}
    >
      <div className={styles.control}>
        <input
          {...inputProps}
          {...getControlAria(inputId, error, {
            'aria-invalid': inputProps['aria-invalid'],
            'aria-describedby': describedBy || undefined,
          })}
          id={inputId}
          placeholder={placeholder}
          className={joinClassNames(
            styles[variant],
            action ? styles.withAction : undefined,
          )}
        />
        {action && <div className={styles.action}>{action}</div>}
      </div>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
    </Field>
  )
}
