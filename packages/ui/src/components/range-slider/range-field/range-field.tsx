import { useRangeField } from '@ui/hooks'
import type { RangeFieldProps } from '@ui/types'
import styles from '../range-slider.module.css'

export function RangeField({ label, ...options }: RangeFieldProps) {
  const { text, focus, type, blur, keyDown } = useRangeField(options)

  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-label={label}
      value={text}
      className={styles.field}
      onFocus={focus}
      onChange={(event) => type(event.currentTarget.value)}
      onBlur={blur}
      onKeyDown={keyDown}
    />
  )
}
