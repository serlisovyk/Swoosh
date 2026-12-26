import type { ProductColorsProps } from '../../types'
import styles from './product-colors.module.css'

export function ProductColors({ colors }: ProductColorsProps) {
  return (
    <div className={styles.colors}>
      <span className={styles.label} aria-hidden="true">
        Colors:
      </span>
      <ul className={styles.list} aria-label="Colors">
        {colors.map((color) => (
          <li key={color.name}>
            <span
              className={styles.swatch}
              style={{ backgroundColor: color.hex }}
              aria-hidden="true"
            />
            <span className={styles.hidden}>{color.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
