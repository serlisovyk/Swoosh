import { useCategoriesQuery } from '@/features/categories'
import type { ProductDetails } from '../types'

export function useCategoryOptions(product: ProductDetails | undefined) {
  const { categories, isEmpty, errorMessage, reload } = useCategoriesQuery()

  const productCategories = product ? [product.category] : []
  const shownCategories = categories.length > 0 ? categories : productCategories

  const options = shownCategories.map(({ id, name }) => ({
    value: id,
    label: name,
  }))

  return { categories: options, isEmpty, errorMessage, reload }
}
