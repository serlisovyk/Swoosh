import type { INestApplicationContext } from '@nestjs/common'
import { CategoriesService, CategoryInput } from '@/modules/catalog/categories'
import { createMissing, toInput } from './seed.utils'
import type { CategorySeed } from './demo-data.types'

export async function seedCategories(
  app: INestApplicationContext,
  seeds: CategorySeed[],
): Promise<Map<string, string>> {
  const categories = app.get(CategoriesService)

  for (const { name, slug } of seeds) {
    const input = await toInput(CategoryInput, { name, slug })

    await createMissing(() => categories.create(input, null))
  }

  const saved = await categories.findAll()

  return new Map(saved.map(({ slug, id }) => [slug, id]))
}
