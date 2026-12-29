import { useId } from 'react'
import { IconButton } from '@swoosh/ui'
import { parseChange } from '../../../../utils'
import { STOCK_STEP } from '../../../../constants'
import type { StockSizeProps, StockStep } from '../../../../types'
import styles from './stock-size-line.module.css'

export function StockSizeLine({
  colorName,
  size,
  draft,
  isGuest,
  isSaving,
}: StockSizeProps) {
  const { id, stock } = size

  const errorId = useId()

  const text = draft.texts[id] ?? ''
  const change = parseChange(text)
  const isShort = draft.shortSizeIds.includes(id)

  const label = `${colorName}, size ${size.size}`
  const next = stock + change
  const hasNext = change !== 0 && next >= 0

  function handleStep(direction: StockStep) {
    if (!isSaving) draft.step(id, direction)
  }

  return (
    <div className={styles.line}>
      <span className={styles.size}>{size.size}</span>
      <span className={styles.stock}>{stock} in stock</span>
      <div className={styles.stepper}>
        <IconButton
          icon="minus"
          aria-label={`Take one from ${label}`}
          className={styles.step}
          disabled={isGuest}
          onClick={() => handleStep(STOCK_STEP.TAKE)}
        />
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label={`Change of ${label}`}
          aria-invalid={isShort || undefined}
          aria-describedby={isShort ? errorId : undefined}
          value={text}
          readOnly={isSaving}
          disabled={isGuest}
          className={styles.input}
          onChange={(event) => draft.type(id, event.target.value)}
          onBlur={() => draft.tidy(id)}
        />
        <IconButton
          icon="plus"
          aria-label={`Add one to ${label}`}
          className={styles.step}
          disabled={isGuest}
          onClick={() => handleStep(STOCK_STEP.ADD)}
        />
      </div>
      <output className={styles.next}>
        {hasNext && (
          <>
            <span aria-hidden="true">→ </span>
            <span className={styles.spoken}>Will be </span>
            {next}
          </>
        )}
      </output>
      {isShort && (
        <span id={errorId} className={styles.error}>
          Only {stock} in stock
        </span>
      )}
    </div>
  )
}
