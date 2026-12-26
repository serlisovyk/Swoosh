import { FIRST_ROW_SIZE } from '../../constants'
import type { ProductGridProps } from '../../types'
import { ProductCard } from '../product-card'
import styles from '../../styles/product-grid.module.css'

export function ProductGrid({
  products,
  isFirstRowEager = false,
}: ProductGridProps) {
  const eagerCount = isFirstRowEager ? FIRST_ROW_SIZE : 0

  return (
    <ul className={styles.grid}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} isPhotoEager={index < eagerCount} />
        </li>
      ))}
    </ul>
  )
}
