import { useId } from 'react'
import { FieldError } from '@ui/components/field-error'
import { RequiredMark } from '@ui/components/required-mark'
import { getControlAria, joinClassNames } from '@ui/utils'
import { STARS } from '@ui/constants'
import type { RatingInputProps } from '@ui/types'
import { RatingRadio } from './rating-radio'
import styles from './rating-input.module.css'

export function RatingInput({
  label,
  name,
  defaultValue,
  error,
  required,
  disabled,
  className,
  ref,
  onChange,
  onBlur,
}: RatingInputProps) {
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
      <legend id={labelId} className={styles.caption}>
        {label}
        {required && <RequiredMark />}
      </legend>
      <div className={styles.stars}>
        {STARS.map((star) => (
          <RatingRadio
            key={star}
            star={star}
            name={name}
            defaultChecked={star === defaultValue}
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
