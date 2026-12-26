import { Tabs } from '@swoosh/ui'
import { ProductCharacteristics } from '../product-characteristics'
import { PRODUCT_DETAILS_ID, PRODUCT_TABS } from '../../constants'
import type { ProductProps } from '../../types'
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
        ]}
      />
    </div>
  )
}
