import Link from 'next/link'
import { formatPrice } from '@swoosh/shared'
import { ProductPhoto } from '@/features/products'
import { ROUTES } from '@/shared/config'
import { visuallyHidden } from '@/shared/styles'
import { getLineProblem } from '../../utils'
import type { CartLineProps } from '../../types'
import { LineQuantity } from '../line-quantity'
import { RemoveLineButton } from './remove-line-button'
import styles from './cart-line-row.module.css'

export function CartLineRow({ line }: CartLineProps) {
  const { name, slug, photo, color, size, price, sum, maxQuantity } = line

  const photos = photo ? [photo] : []
  const problem = getLineProblem(line)

  return (
    <li className={styles.line}>
      <div className={styles.product}>
        <div className={styles.photo}>
          <ProductPhoto photos={photos} sizes="90px" />
        </div>
        <div className={styles.info}>
          <Link href={ROUTES.PRODUCT(slug)} className={styles.name}>
            {name}
          </Link>
          <p className={styles.details}>
            <span>Color: {color}</span> <span>Size: {size}</span>
          </p>
          {problem && <p className={styles.problem}>{problem}</p>}
        </div>
      </div>
      <p className={styles.price}>
        <span className={visuallyHidden.hidden}>Price: </span>
        {formatPrice(price)}
      </p>
      <div className={styles.quantity}>
        {maxQuantity > 0 && <LineQuantity line={line} />}
      </div>
      <p className={styles.sum}>
        <span className={visuallyHidden.hidden}>Sum: </span>
        {formatPrice(sum)}
      </p>
      <RemoveLineButton line={line} />
    </li>
  )
}
