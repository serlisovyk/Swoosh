import { formatPrice, GENDER_LABELS } from '@swoosh/shared'
import { Heading } from '@swoosh/ui'
import { Logo } from '@/shared/layout'
import { findMainPhoto, toSheetDetails } from '../../utils'
import { SHEET_PHOTO_ID } from '../../constants'
import type { ProductSheetProps } from '../../types'
import { SheetColor } from './sheet-color'
import styles from './product-sheet.module.css'

export function ProductSheet({ product }: ProductSheetProps) {
  const {
    name,
    category,
    gender,
    price,
    oldPrice,
    colors,
    description,
    photos,
  } = product

  const photo = findMainPhoto(photos)
  const genderLabel = GENDER_LABELS[gender].toLowerCase()
  const details = toSheetDetails(product)

  return (
    <section className={styles.sheet} aria-label="Printed card">
      <Logo />
      <div className={styles.head}>
        {photo && (
          <img
            id={SHEET_PHOTO_ID}
            src={photo.sizes.at(-1)?.url}
            alt={photo.alt}
            className={styles.photo}
          />
        )}
        <div className={styles.facts}>
          <Heading level={2} className={styles.name}>
            {name}
          </Heading>
          <p>
            {category.name}, {genderLabel}
          </p>
          <p className={styles.prices}>
            <span className={styles.price}>{formatPrice(price)}</span>
            {typeof oldPrice === 'number' && (
              <span>was {formatPrice(oldPrice)}</span>
            )}
          </p>
          <ul className={styles.colors}>
            {colors.map((color) => (
              <SheetColor key={color.id} color={color} />
            ))}
          </ul>
        </div>
      </div>
      <p className={styles.description}>{description}</p>
      {details.length > 0 && (
        <dl className={styles.details}>
          {details.map(({ label, value }) => (
            <div key={label} className={styles.detail}>
              <dt className={styles.term}>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
