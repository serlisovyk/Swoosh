'use client'

import { useId, type KeyboardEvent } from 'react'
import { FieldError } from '@ui/components/field-error'
import { useQuantity } from '@ui/hooks'
import { getControlAria, joinClassNames } from '@ui/utils'
import { CONTROL_SIZE, QUANTITY_MAX_DIGITS } from '@ui/constants'
import type { QuantityInputProps } from '@ui/types'
import { QuantityButton } from './quantity-button'
import styles from './quantity-input.module.css'

export function QuantityInput({
  label,
  name,
  value,
  defaultValue,
  min = 1,
  max,
  size = CONTROL_SIZE.MEDIUM,
  error,
  disabled = false,
  className,
  onValueChange,
}: QuantityInputProps) {
  const inputId = useId()

  const { text, isAtMin, isAtMax, type, commit, step } = useQuantity({
    value,
    defaultValue,
    min,
    max,
    onValueChange,
  })

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      commit()
    }
  }

  return (
    <fieldset
      aria-label={label}
      className={joinClassNames(styles.quantity, styles[size], className)}
    >
      <div className={styles.control}>
        <QuantityButton
          icon="minus"
          label="Decrease quantity"
          isAtLimit={isAtMin}
          disabled={disabled}
          onClick={() => step(-1)}
        />
        <input
          {...getControlAria(inputId, error, {})}
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={QUANTITY_MAX_DIGITS}
          aria-label={label}
          name={name}
          value={text}
          disabled={disabled}
          className={styles.input}
          onChange={(event) => type(event.currentTarget.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
        />
        <QuantityButton
          icon="plus"
          label="Increase quantity"
          isAtLimit={isAtMax}
          disabled={disabled}
          onClick={() => step(1)}
        />
      </div>
      {error && <FieldError inputId={inputId}>{error}</FieldError>}
    </fieldset>
  )
}
