import Link from 'next/link'
import { ROUTES } from '@/shared/config'
import { ProductBadges } from '../product-badges'
import { ProductColors } from '../product-colors'
import { ProductPhoto } from '../product-photo'
import { ProductPrice } from '../product-price'
import type { ProductCardProps } from '../../types'
import styles from './product-card.module.css'

export function ProductCard({ product }: ProductCardProps) {
  const genderLabels = {
    MEN: 'Men',
    WOMEN: 'Women',
    KIDS: 'Kids',
    UNISEX: 'Unisex',
  }

  const className = product.isInStock
    ? styles.card
    : `${styles.card} ${styles.soldOut}`

  return (
    <article className={className}>
      <div className={styles.media}>
        <div className={styles.photo}>
          <ProductPhoto photos={product.photos} />
        </div>
        <ProductBadges product={product} />
      </div>
      <div className={styles.info}>
        <p className={styles.gender}>{genderLabels[product.gender]}</p>
        <p className={styles.name}>
          <Link className={styles.link} href={ROUTES.PRODUCT(product.slug)}>
            {product.name}
          </Link>
        </p>
        <ProductColors colors={product.colors} />
        <ProductPrice product={product} />
      </div>
    </article>
  )
}
