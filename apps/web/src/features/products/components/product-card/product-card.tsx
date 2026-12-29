import Link from 'next/link'
import { GENDER_LABELS } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import { CARD_PHOTO_SIZES, WIDE_CARD_PHOTO_SIZES } from '../../constants'
import type { ProductCardProps } from '../../types'
import { FavoriteButton } from '../favorite-button'
import { ProductBadges } from '../product-badges'
import { ProductColors } from '../product-colors'
import { ProductPhoto } from '../product-photo'
import { ProductPrice } from '../product-price'
import styles from './product-card.module.css'

export function ProductCard({
  product,
  isPhotoEager = false,
  isWide = false,
}: ProductCardProps) {
  const classNames = [
    styles.card,
    isWide && styles.wide,
    !product.isInStock && styles.soldOut,
  ]

  const className = classNames.filter(Boolean).join(' ')
  const photoSizes = isWide ? WIDE_CARD_PHOTO_SIZES : CARD_PHOTO_SIZES

  return (
    <article className={className}>
      <div className={styles.media}>
        <div className={styles.photo}>
          <ProductPhoto
            photos={product.photos}
            sizes={photoSizes}
            isEager={isPhotoEager}
          />
        </div>
        <ProductBadges product={product} />
        <FavoriteButton productId={product.id} productName={product.name} />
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
