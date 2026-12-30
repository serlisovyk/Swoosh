import { useCategoriesQuery } from '@/features/categories'
import type { ProductDetails } from '../types'

export function useCategoryOptions(product: ProductDetails | undefined) {
  const { categories, isEmpty, errorMessage, reload } = useCategoriesQuery()

  const shownCategories = categories.length > 0 ? categories : product?.category

  const options = [shownCategories ?? []]
    .flat()
    .map(({ id, name }) => ({ value: id, label: name }))

  return { categories: options, isEmpty, errorMessage, reload }
}
