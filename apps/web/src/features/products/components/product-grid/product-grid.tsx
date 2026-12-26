import { ProductCard } from '../product-card'
import type { ProductGridProps } from '../../types'
import styles from '../../styles/product-grid.module.css'

export function ProductGrid({ products }: ProductGridProps) {
  return (
    <ul className={styles.grid}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  )
}
