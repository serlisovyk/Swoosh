import type { RadioButtonProps } from '@ui/types'
import styles from '../radio-group.module.css'

export function RadioButton({
  name,
  option,
  defaultChecked,
  onChange,
}: RadioButtonProps) {
  return (
    <div className={styles.option}>
      <label className={styles.row}>
        <input
          type="radio"
          name={name}
          value={option.value}
          defaultChecked={defaultChecked}
          onChange={onChange}
          className={styles.circle}
        />
        {option.label}
      </label>
      {option.content && <div className={styles.content}>{option.content}</div>}
    </div>
  )
}
