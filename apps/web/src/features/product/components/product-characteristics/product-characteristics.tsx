import { GENDER_LABELS } from '@/features/products'
import type { ProductProps } from '../../types'
import { Characteristic } from './characteristic'
import styles from './product-characteristics.module.css'

export function ProductCharacteristics({ product }: ProductProps) {
  const { gender, colors, country, material, category, releaseYear } = product

  const colorNames = colors.map(({ name }) => name).join(', ')

  return (
    <dl className={styles.characteristics}>
      <Characteristic label="Gender" value={GENDER_LABELS[gender]} />
      <Characteristic label="Colors" value={colorNames} />
      <Characteristic label="Country" value={country} />
      <Characteristic label="Material" value={material} />
      <Characteristic label="Category" value={category.name} />
      <Characteristic label="Release year" value={releaseYear} />
    </dl>
  )
}
