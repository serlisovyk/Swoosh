import type { SliderDotsProps } from '@ui/types'
import styles from '../slider.module.css'

export function SliderDots({
  listId,
  stopCount,
  position,
  onSelect,
}: SliderDotsProps) {
  return (
    <div className={styles.dots}>
      {Array.from({ length: stopCount }, (_, stop) => (
        <button
          key={stop}
          type="button"
          className={styles.dot}
          aria-label={`Show slide ${stop + 1}`}
          aria-controls={listId}
          aria-current={stop === position || undefined}
          onClick={() => onSelect(stop)}
        />
      ))}
    </div>
  )
}
