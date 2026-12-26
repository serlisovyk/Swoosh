import { Suspense } from 'react'
import { ProductGridSkeleton } from '@/features/products'
import { CatalogContent } from '../catalog-content'
import type { CatalogScreenProps } from '../../types'
import styles from './catalog-screen.module.css'

export function CatalogScreen({ params, searchParams }: CatalogScreenProps) {
  return (
    <div className={styles.screen}>
      <Suspense fallback={<ProductGridSkeleton />}>
        <CatalogContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
