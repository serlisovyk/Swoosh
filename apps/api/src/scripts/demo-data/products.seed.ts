import type { INestApplicationContext } from '@nestjs/common'
import {
  ProductInput,
  ProductsService,
  type Product,
} from '@/modules/catalog/products'
import { LocalJobsService } from './local-jobs.service'
import { toPhotos, toProductFields, toStock } from './demo-data.utils'
import { createMissing, toInput, uploadPhoto } from './seed.utils'
import type { CategorySeed, ProductSeed, ReadPicture } from './demo-data.types'

async function saveStock(
  products: ProductsService,
  seed: ProductSeed,
  { colors }: Product,
): Promise<void> {
  const changes = colors
    .flatMap(({ sizes }, colorIndex) =>
      sizes.map(({ id }, sizeIndex) => ({
        sizeId: id,
        change: toStock(seed, colorIndex, sizeIndex),
      })),
    )
    .filter(({ change }) => change > 0)

  if (changes.length > 0) await products.changeStock({ changes }, null)
}

async function createProduct(
  app: INestApplicationContext,
  seed: ProductSeed,
  categoryId: string,
  readPicture: ReadPicture,
): Promise<boolean> {
  const products = app.get(ProductsService)
  const input = await toInput(ProductInput, toProductFields(seed, categoryId))

  const created = await createMissing(() => products.create(input, null))

  if (!created) return false

  await products.update(created.id, { isWithdrawn: false }, null)

  await saveStock(products, seed, created)

  const photos = await Promise.all(
    toPhotos(seed).map(async ({ picture, alt }) => {
      const fileId = await uploadPhoto(app, readPicture, picture)

      return { fileId, alt }
    }),
  )

  const isWithdrawn = seed.isWithdrawn ?? false

  await products.update(created.id, { photos, isWithdrawn }, null)
  await app.get(LocalJobsService).run()

  return true
}

export async function seedProducts(
  app: INestApplicationContext,
  categories: CategorySeed[],
  categoryIds: Map<string, string>,
  readPicture: ReadPicture,
): Promise<number> {
  let count = 0

  for (const { slug, products } of categories) {
    const categoryId = categoryIds.get(slug)

    if (!categoryId) throw new Error(`No category with the slug ${slug}`)

    for (const seed of products) {
      const isCreated = await createProduct(app, seed, categoryId, readPicture)

      if (isCreated) count += 1
    }
  }

  return count
}
