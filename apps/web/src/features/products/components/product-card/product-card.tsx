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
  const { id, name, slug, gender, photos, colors, isInStock } = product

  const classNames = [
    styles.card,
    isWide && styles.wide,
    !isInStock && styles.soldOut,
  ]

  const className = classNames.filter(Boolean).join(' ')
  const photoSizes = isWide ? WIDE_CARD_PHOTO_SIZES : CARD_PHOTO_SIZES

  return (
    <article className={className}>
      <div className={styles.media}>
        <div className={styles.photo}>
          <ProductPhoto
            photos={photos}
            sizes={photoSizes}
            isEager={isPhotoEager}
          />
        </div>
        <ProductBadges product={product} />
        <FavoriteButton productId={id} productName={name} />
      </div>
      <div className={styles.info}>
        <p className={styles.gender}>{GENDER_LABELS[gender]}</p>
        <p className={styles.name}>
          <Link className={styles.link} href={ROUTES.PRODUCT(slug)}>
            {name}
          </Link>
        </p>
        <ProductColors colors={colors} />
        <ProductPrice product={product} />
      </div>
    </article>
  )
}
