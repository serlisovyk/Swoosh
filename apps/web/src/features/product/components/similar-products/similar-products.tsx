import { getProducts } from '@/features/catalog'
import { ProductSlider } from '@/features/products'
import { ROUTES } from '@/shared/config'
import { getProduct } from '../../api'
import { SIMILAR_PRODUCTS_MAX } from '../../constants'
import type { ProductScreenProps } from '../../types'

export async function SimilarProducts({ params }: ProductScreenProps) {
  const { slug } = await params

  const product = await getProduct(slug)

  if (!product) return

  const { category } = product

  const categoryProducts = await getProducts({
    categoryIds: [category.id],
    page: 1,
    pageSize: SIMILAR_PRODUCTS_MAX + 1,
  })

  if (!categoryProducts) return

  const others = categoryProducts.items.filter((item) => item.slug !== slug)
  const similar = others.slice(0, SIMILAR_PRODUCTS_MAX)

  if (similar.length === 0) return

  return (
    <ProductSlider
      heading="Similar sneakers"
      products={similar}
      viewAllHref={ROUTES.CATEGORY(category.slug)}
    />
  )
}
