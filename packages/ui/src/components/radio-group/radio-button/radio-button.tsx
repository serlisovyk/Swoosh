import type { RadioButtonProps } from '@ui/types'
import styles from '../radio-group.module.css'

export function RadioButton({
  name,
  option,
  defaultChecked,
  ref,
  onChange,
  onBlur,
}: RadioButtonProps) {
  return (
    <div className={styles.option}>
      <label className={styles.row}>
        <input
          type="radio"
          name={name}
          value={option.value}
          defaultChecked={defaultChecked}
          ref={ref}
          onChange={onChange}
          onBlur={onBlur}
          className={styles.circle}
        />
        {option.label}
      </label>
      {option.content && <div className={styles.content}>{option.content}</div>}
    </div>
  )
}
