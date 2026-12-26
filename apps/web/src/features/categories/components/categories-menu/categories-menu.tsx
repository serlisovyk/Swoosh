import { CatalogMenu } from '@/shared/layout'
import { getCategories } from '../../api'

export async function CategoriesMenu() {
  const categories = await getCategories()

  return <CatalogMenu categories={categories} />
}
