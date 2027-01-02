import type { INestApplicationContext } from '@nestjs/common'
import { CategoriesService } from '@/modules/catalog/categories'
import type { CategorySeed } from './test-data.types'
import { createProduct } from './products.seed'

export async function seedCategories(
  app: INestApplicationContext,
  seeds: CategorySeed[],
): Promise<void> {
  const categories = app.get(CategoriesService)

  for (const { name, slug, products } of seeds) {
    const category = await categories.create({ name, slug }, null)

    for (const product of products) {
      await createProduct(app, product, category.id)
    }
  }
}
