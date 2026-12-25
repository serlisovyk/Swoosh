import { joinClassNames } from '@ui/utils'
import type { RangeHandleProps } from '@ui/types'
import styles from '../range-slider.module.css'

export function RangeHandle({
  label,
  value,
  min,
  max,
  step,
  valueText,
  className,
  onMove,
  onCommit,
}: RangeHandleProps) {
  function listenToChange(input: HTMLInputElement | null) {
    if (!input) return

    const handleChange = () => onCommit(Number(input.value))

    input.addEventListener('change', handleChange)

    return () => input.removeEventListener('change', handleChange)
  }

  return (
    <input
      ref={listenToChange}
      type="range"
      aria-label={label}
      aria-valuetext={valueText}
      min={min}
      max={max}
      step={step}
      value={value}
      className={joinClassNames(styles.handle, className)}
      onChange={(event) => onMove(Number(event.currentTarget.value))}
    />
  )
}
