import { Heading } from '@swoosh/ui'
import { ProductColors, ProductPrice } from '@/features/products'
import { PRODUCT_DETAILS_ID } from '../../constants'
import type { ProductProps } from '../../types'
import styles from './product-summary.module.css'

export function ProductSummary({ product }: ProductProps) {
  const { name, description, colors, isWithdrawn } = product

  return (
    <div className={styles.summary}>
      <div className={styles.title}>
        <Heading level={1}>{name}</Heading>
        <p className={styles.excerpt}>{description}</p>
        <a className={styles.more} href={`#${PRODUCT_DETAILS_ID}`}>
          Full description
        </a>
      </div>
      <ProductColors colors={colors} />
      {isWithdrawn ? (
        <p className={styles.withdrawn}>No longer on sale</p>
      ) : (
        <ProductPrice product={product} />
      )}
    </div>
  )
}
