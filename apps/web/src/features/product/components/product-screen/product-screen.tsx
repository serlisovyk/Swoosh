import { Suspense } from 'react'
import type { ProductScreenProps } from '../../types'
import { ProductContent } from '../product-content'
import { ProductPageSkeleton } from '../product-page-skeleton'
import { SimilarProducts } from '../similar-products'
import styles from './product-screen.module.css'

export function ProductScreen({ params }: ProductScreenProps) {
  return (
    <>
      <div className={styles.screen}>
        <Suspense fallback={<ProductPageSkeleton />}>
          <ProductContent params={params} />
        </Suspense>
      </div>
      <Suspense>
        <SimilarProducts params={params} />
      </Suspense>
    </>
  )
}
