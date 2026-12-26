import { getCategories } from '@/features/categories'
import { CategoryList } from '../category-list'

export async function ServerCategories() {
  const categories = await getCategories()

  if (!categories) {
    return <p role="alert">The categories could not be loaded.</p>
  }

  return <CategoryList categories={categories} />
}
