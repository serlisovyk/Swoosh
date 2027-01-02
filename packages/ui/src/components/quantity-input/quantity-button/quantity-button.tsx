import { Icon } from '@ui/components/icon'
import type { QuantityButtonProps } from '@ui/types'
import styles from '../quantity-input.module.css'

export function QuantityButton({
  icon,
  label,
  isAtLimit,
  onClick,
}: QuantityButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={label}
      aria-disabled={isAtLimit || undefined}
      onClick={onClick}
    >
      <Icon name={icon} />
    </button>
  )
}
