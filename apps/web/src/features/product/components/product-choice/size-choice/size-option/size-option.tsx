import type { SizeOptionProps } from '../../../../types'
import styles from './size-option.module.css'

export function SizeOption({
  size,
  groupName,
  isChosen,
  onChoose,
}: SizeOptionProps) {
  const isSoldOut = size.stock === 0

  return (
    <label className={styles.option}>
      <input
        className={styles.input}
        type="radio"
        name={groupName}
        aria-label={isSoldOut ? `${size.size}, sold out` : undefined}
        checked={isChosen}
        disabled={isSoldOut}
        onChange={() => onChoose(size)}
      />
      {size.size}
    </label>
  )
}
