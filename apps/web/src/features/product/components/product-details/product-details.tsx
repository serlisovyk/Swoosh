import { Tabs } from '@swoosh/ui'
import { ProductReviews } from '@/features/reviews'
import { PRODUCT_DETAILS_ID, PRODUCT_TABS } from '../../constants'
import type { ProductProps } from '../../types'
import { ProductCharacteristics } from '../product-characteristics'
import styles from './product-details.module.css'

export function ProductDetails({ product }: ProductProps) {
  return (
    <div className={styles.details} id={PRODUCT_DETAILS_ID}>
      <Tabs
        aria-label="About the product"
        tabs={[
          {
            ...PRODUCT_TABS.DESCRIPTION,
            content: (
              <p className={styles.description}>{product.description}</p>
            ),
          },
          {
            ...PRODUCT_TABS.CHARACTERISTICS,
            content: <ProductCharacteristics product={product} />,
          },
          {
            ...PRODUCT_TABS.REVIEWS,
            content: (
              <ProductReviews productId={product.id} rating={product.rating} />
            ),
          },
        ]}
      />
    </div>
  )
}
