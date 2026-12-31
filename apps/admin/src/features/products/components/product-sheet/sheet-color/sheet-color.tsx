import { formatSizes } from '../../../utils'
import type { SheetColorProps } from '../../../types'
import styles from './sheet-color.module.css'

export function SheetColor({ color }: SheetColorProps) {
  const { name, sizes } = color

  const sizeList = formatSizes(sizes.map(({ size }) => size))

  return (
    <li className={styles.color}>
      <span className={styles.name}>{name}</span> {sizeList}
    </li>
  )
}
