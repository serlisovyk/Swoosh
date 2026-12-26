import { Badge } from '@swoosh/ui'
import type { ProductCardProps } from '../../types'
import styles from './product-badges.module.css'

export function ProductBadges({ product }: ProductCardProps) {
  const { isInStock, isNew, isHit, discountPercent } = product

  return (
    <div className={styles.badges}>
      {!isInStock && <Badge variant="redOutline">Out of stock</Badge>}
      {isNew && <Badge variant="black">New</Badge>}
      {isHit && <Badge variant="blue">Hit</Badge>}
      {discountPercent > 0 && (
        <Badge variant="orange">-{discountPercent}%</Badge>
      )}
    </div>
  )
}
