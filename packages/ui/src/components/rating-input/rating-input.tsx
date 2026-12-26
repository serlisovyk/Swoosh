import { useId } from 'react'
import { FieldError } from '@ui/components/field-error'
import { Icon } from '@ui/components/icon'
import { RequiredMark } from '@ui/components/required-mark'
import { getControlAria, joinClassNames } from '@ui/utils'
import { STARS } from '@ui/constants'
import type { RatingInputProps } from '@ui/types'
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
          <label key={star} className={styles.star}>
            <input
              ref={ref}
              type="radio"
              name={name}
              value={star}
              defaultChecked={star === defaultValue}
              aria-label={star === 1 ? '1 star' : `${star} stars`}
              className={styles.radio}
              onChange={onChange}
              onBlur={onBlur}
            />
            <Icon name="star" />
          </label>
        ))}
      </div>
      {error && <FieldError inputId={groupId}>{error}</FieldError>}
    </fieldset>
  )
}
