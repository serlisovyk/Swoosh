import { Icon } from '@ui/components/icon'
import type { RatingRadioProps } from '@ui/types'
import styles from '../rating-input.module.css'

export function RatingRadio({
  star,
  name,
  defaultChecked,
  ref,
  onChange,
  onBlur,
}: RatingRadioProps) {
  const starLabel = star === 1 ? '1 star' : `${star} stars`

  return (
    <label className={styles.star}>
      <input
        ref={ref}
        type="radio"
        name={name}
        value={star}
        defaultChecked={defaultChecked}
        aria-label={starLabel}
        className={styles.radio}
        onChange={onChange}
        onBlur={onBlur}
      />
      <Icon name="star" />
    </label>
  )
}
