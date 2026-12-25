import { Icon } from '@ui/components/icon'
import type { SliderArrowProps } from '@ui/types'
import styles from '../slider.module.css'

export function SliderArrow({
  icon,
  label,
  listId,
  isAtEdge,
  onClick,
}: SliderArrowProps) {
  return (
    <button
      type="button"
      className={styles.arrow}
      aria-label={label}
      aria-controls={listId}
      aria-disabled={isAtEdge || undefined}
      onClick={onClick}
    >
      <Icon name={icon} />
    </button>
  )
}
