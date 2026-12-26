import Link from 'next/link'
import { formatPrice } from '@swoosh/shared'
import { getLineProblem, LineQuantity } from '@/features/cart'
import { ProductPhoto } from '@/features/products'
import { ROUTES } from '@/shared/config'
import type { OrderLineProps } from '../../../types'
import styles from './order-line.module.css'

export function OrderLine({ line }: OrderLineProps) {
  const { name, slug, photo, color, size, sum, maxQuantity } = line

  const photos = photo ? [photo] : []
  const problem = getLineProblem(line)

  return (
    <li className={styles.line}>
      <div className={styles.photo}>
        <ProductPhoto photos={photos} sizes="70px" />
      </div>
      <div className={styles.info}>
        <div className={styles.title}>
          <Link href={ROUTES.PRODUCT(slug)} className={styles.name}>
            {name}
          </Link>
          <span className={styles.sum}>{formatPrice(sum)}</span>
        </div>
        <p className={styles.details}>
          <span>Color: {color}</span> <span>Size: {size}</span>
        </p>
        {problem && <p className={styles.problem}>{problem}</p>}
        {maxQuantity > 0 && <LineQuantity line={line} />}
      </div>
    </li>
  )
}
