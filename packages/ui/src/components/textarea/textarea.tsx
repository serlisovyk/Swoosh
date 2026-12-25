import { useId } from 'react'
import { Field } from '@ui/components/field'
import { getControlAria, getControlPlaceholder } from '@ui/utils'
import type { TextareaProps } from '@ui/types'
import styles from './textarea.module.css'

export function Textarea({
  label,
  error,
  variant = 'box',
  className,
  ...textareaProps
}: TextareaProps) {
  const generatedId = useId()
  const textareaId = textareaProps.id ?? generatedId

  const placeholder = getControlPlaceholder(variant, textareaProps.placeholder)

  return (
    <Field
      inputId={textareaId}
      label={label}
      error={error}
      variant={variant}
      isRequired={textareaProps.required}
      className={className}
    >
      <div className={variant === 'line' ? styles.lineArea : undefined}>
        <textarea
          {...textareaProps}
          {...getControlAria(textareaId, error, textareaProps)}
          id={textareaId}
          placeholder={placeholder}
          className={styles[variant]}
        />
      </div>
    </Field>
  )
}
