import { Suspense } from 'react'
import { ProductSliderSkeleton } from '@/features/products'
import type { ProductCollectionProps } from '../../types'
import { CollectionProducts } from './collection-products'

export function ProductCollection({ collection }: ProductCollectionProps) {
  return (
    <Suspense fallback={<ProductSliderSkeleton isWide={collection.isWide} />}>
      <CollectionProducts collection={collection} />
    </Suspense>
  )
}
