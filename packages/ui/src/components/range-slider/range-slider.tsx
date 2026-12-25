'use client'

import { useId } from 'react'
import { useRangeSlider } from '@ui/hooks'
import { getRangePosition, joinClassNames } from '@ui/utils'
import { HANDLES_TOGETHER_PERCENT } from '@ui/constants'
import type { RangeSliderProps } from '@ui/types'
import { RangeField } from './range-field'
import { RangeHandle } from './range-handle'
import styles from './range-slider.module.css'

export function RangeSlider({
  label,
  min,
  max,
  step = 1,
  value,
  defaultValue,
  className,
  formatValue,
  onValueChange,
  onValueCommit,
}: RangeSliderProps) {
  const labelId = useId()
  const { range, move, commit, type } = useRangeSlider({
    min,
    max,
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
  })

  const start = getRangePosition(range.from, min, max)
  const end = getRangePosition(range.to, min, max)
  const isAtEnd = end === 100
  const areTogether = end - start < HANDLES_TOGETHER_PERCENT
  const isSplit = areTogether && start > 0 && !isAtEnd

  return (
    <fieldset
      aria-labelledby={labelId}
      className={joinClassNames(styles.slider, className)}
    >
      <span id={labelId}>{label}:</span>
      <div className={styles.track}>
        <div className={styles.line}>
          <div
            className={styles.fill}
            style={{ left: `${start}%`, right: `${100 - end}%` }}
          />
        </div>
        <RangeHandle
          label={`${label}: lower handle`}
          value={range.from}
          min={min}
          max={max}
          step={step}
          valueText={formatValue(range.from)}
          className={isAtEnd ? styles.onTop : undefined}
          onMove={(next) => move('from', next)}
          onCommit={(next) => commit('from', next)}
        />
        <RangeHandle
          label={`${label}: upper handle`}
          value={range.to}
          min={min}
          max={max}
          step={step}
          valueText={formatValue(range.to)}
          className={isSplit ? styles.rightHalf : undefined}
          onMove={(next) => move('to', next)}
          onCommit={(next) => commit('to', next)}
        />
      </div>
      <div className={styles.fields}>
        <RangeField
          label={`${label} from`}
          value={range.from}
          formatValue={formatValue}
          onType={(draft) => type('from', draft)}
        />
        <span aria-hidden="true" className={styles.dash}>
          —
        </span>
        <RangeField
          label={`${label} to`}
          value={range.to}
          formatValue={formatValue}
          onType={(draft) => type('to', draft)}
        />
      </div>
    </fieldset>
  )
}
