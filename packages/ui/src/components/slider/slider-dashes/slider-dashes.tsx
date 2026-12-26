import type { SliderDashesProps } from '@ui/types'
import styles from '../slider.module.css'

export function SliderDashes({ stopCount, position }: SliderDashesProps) {
  return (
    <div className={styles.dashes} aria-hidden>
      {Array.from({ length: stopCount }, (_, stop) => (
        <span
          key={stop}
          className={styles.dash}
          data-current={stop === position || undefined}
        />
      ))}
    </div>
  )
}
