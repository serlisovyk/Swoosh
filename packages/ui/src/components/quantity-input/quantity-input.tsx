'use client'

import type { KeyboardEvent } from 'react'
import { useQuantity } from '@ui/hooks'
import { joinClassNames } from '@ui/utils'
import { CONTROL_SIZE, QUANTITY_MAX_DIGITS } from '@ui/constants'
import type { QuantityInputProps } from '@ui/types'
import { QuantityButton } from './quantity-button'
import styles from './quantity-input.module.css'

export function QuantityInput({
  label,
  value,
  max,
  size = CONTROL_SIZE.MEDIUM,
  onValueChange,
}: QuantityInputProps) {
  const { text, isAtMin, isAtMax, type, commit, step } = useQuantity({
    value,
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
      className={joinClassNames(styles.quantity, styles[size])}
    >
      <div className={styles.control}>
        <QuantityButton
          icon="minus"
          label="Decrease quantity"
          isAtLimit={isAtMin}
          onClick={() => step(-1)}
        />
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={QUANTITY_MAX_DIGITS}
          aria-label={label}
          value={text}
          className={styles.input}
          onChange={(event) => type(event.currentTarget.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
        />
        <QuantityButton
          icon="plus"
          label="Increase quantity"
          isAtLimit={isAtMax}
          onClick={() => step(1)}
        />
      </div>
    </fieldset>
  )
}
