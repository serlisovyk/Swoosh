import { useId } from 'react'
import { FieldError } from '@ui/components/field-error'
import { RequiredMark } from '@ui/components/required-mark'
import { getControlAria, joinClassNames } from '@ui/utils'
import type { RadioGroupProps } from '@ui/types'
import { RadioButton } from './radio-button'
import styles from './radio-group.module.css'

export function RadioGroup({
  label,
  isLabelHidden = false,
  name,
  options,
  defaultValue,
  error,
  required,
  disabled,
  className,
  ref,
  onChange,
  onBlur,
}: RadioGroupProps) {
  const groupId = useId()
  const labelId = `${groupId}-label`

  return (
    <fieldset
      {...getControlAria(groupId, error, {})}
      role="radiogroup"
      aria-labelledby={labelId}
      aria-required={required}
      disabled={disabled}
      className={joinClassNames(styles.group, className)}
    >
      <legend
        id={labelId}
        className={isLabelHidden ? styles.hiddenCaption : styles.caption}
      >
        {label}
        {required && <RequiredMark />}
      </legend>
      <div className={styles.options}>
        {options.map((option) => (
          <RadioButton
            key={option.value}
            name={name}
            option={option}
            defaultChecked={option.value === defaultValue}
            ref={ref}
            onChange={onChange}
            onBlur={onBlur}
          />
        ))}
      </div>
      {error && <FieldError inputId={groupId}>{error}</FieldError>}
    </fieldset>
  )
}
