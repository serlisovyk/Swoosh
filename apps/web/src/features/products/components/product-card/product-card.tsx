import Link from 'next/link'
import { ROUTES } from '@/shared/config'
import { ProductBadges } from '../product-badges'
import { ProductColors } from '../product-colors'
import { ProductPhoto } from '../product-photo'
import { ProductPrice } from '../product-price'
import { GENDER_LABELS } from '../../constants'
import type { ProductCardProps } from '../../types'
import styles from './product-card.module.css'

export function ProductCard({
  product,
  isPhotoEager = false,
}: ProductCardProps) {
  const className = product.isInStock
    ? styles.card
    : `${styles.card} ${styles.soldOut}`

  return (
    <article className={className}>
      <div className={styles.media}>
        <div className={styles.photo}>
          <ProductPhoto photos={product.photos} isEager={isPhotoEager} />
        </div>
        <ProductBadges product={product} />
      </div>
      <div className={styles.info}>
        <p className={styles.gender}>{GENDER_LABELS[product.gender]}</p>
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
