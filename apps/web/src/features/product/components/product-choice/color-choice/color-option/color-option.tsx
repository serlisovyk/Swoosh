import type { ColorOptionProps } from '../../../../types'
import styles from './color-option.module.css'

export function ColorOption({
  color,
  groupName,
  isChosen,
  onChoose,
}: ColorOptionProps) {
  const { name, hex } = color

  return (
    <label className={styles.option}>
      <input
        className={styles.input}
        type="radio"
        name={groupName}
        aria-label={name}
        checked={isChosen}
        onChange={() => onChoose(color)}
      />
      <span
        className={styles.swatch}
        style={{ backgroundColor: hex }}
        aria-hidden="true"
      />
    </label>
  )
}
