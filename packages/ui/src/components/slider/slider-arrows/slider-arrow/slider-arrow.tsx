import { Icon } from '@ui/components/icon'
import type { SliderArrowProps } from '@ui/types'

export function SliderArrow({
  icon,
  label,
  listId,
  isAtEdge,
  className,
  onClick,
}: SliderArrowProps) {
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      aria-controls={listId}
      aria-disabled={isAtEdge || undefined}
      onClick={onClick}
    >
      <Icon name={icon} />
    </button>
  )
}
