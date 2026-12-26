import { Suspense } from 'react'
import { ProductContent } from '../product-content'
import { ProductPageSkeleton } from '../product-page-skeleton'
import type { ProductScreenProps } from '../../types'
import styles from './product-screen.module.css'

export function ProductScreen({ params }: ProductScreenProps) {
  return (
    <div className={styles.screen}>
      <Suspense fallback={<ProductPageSkeleton />}>
        <ProductContent params={params} />
      </Suspense>
    </div>
  )
}
