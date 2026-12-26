import { getProducts } from '@/features/catalog'
import { ProductSlider } from '@/features/products'
import { COLLECTION_REQUEST_SIZE, COLLECTION_SIZE } from '../../../constants'
import type { ProductCollectionProps } from '../../../types'

export async function CollectionProducts({
  collection,
}: ProductCollectionProps) {
  const { heading, filter, viewAllHref, isWide } = collection

  const collectionProducts = await getProducts({
    ...filter,
    page: 1,
    pageSize: COLLECTION_REQUEST_SIZE,
  })

  if (!collectionProducts) return

  const inStockProducts = collectionProducts.items.filter(
    (product) => product.isInStock,
  )
  const shownProducts = inStockProducts.slice(0, COLLECTION_SIZE)

  if (shownProducts.length === 0) return

  return (
    <ProductSlider
      heading={heading}
      products={shownProducts}
      viewAllHref={viewAllHref}
      isWide={isWide}
      hasBorders={false}
    />
  )
}
