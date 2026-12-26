import { Icon } from '@ui/components/icon'
import type { SelectOptionProps } from '@ui/types'
import styles from '../select.module.css'

export function SelectOption({
  id,
  option,
  isChosen,
  isActive,
  onClick,
}: SelectOptionProps) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={isChosen}
      data-active={isActive || undefined}
      className={styles.option}
      onClick={onClick}
    >
      {option.addon}
      <span className={styles.name}>{option.label}</span>
      {isChosen && <Icon name="check" />}
    </div>
  )
}
