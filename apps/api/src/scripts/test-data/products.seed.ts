import type { INestApplicationContext } from '@nestjs/common'
import { ProductsService } from '@/modules/catalog/products'
import { uploadPhoto } from './seed.utils'
import type { ProductSeed } from './test-data.types'

export async function createProduct(
  app: INestApplicationContext,
  { color, sizes, photoAlt, ...fields }: ProductSeed,
  categoryId: string,
): Promise<void> {
  const products = app.get(ProductsService)
  const colors = [{ ...color, sizes: sizes.map(({ size }) => size) }]

  const product = await products.create({ ...fields, categoryId, colors }, null)

  const fileId = await uploadPhoto(app)
  const photos = [{ fileId, alt: photoAlt }]

  await products.update(product.id, { photos, isWithdrawn: false }, null)

  const stockBySize = new Map(sizes.map(({ size, stock }) => [size, stock]))

  const changes = product.colors
    .flatMap((savedColor) => savedColor.sizes)
    .map(({ id, size }) => ({ sizeId: id, change: stockBySize.get(size) ?? 0 }))

  await products.changeStock({ changes }, null)
}
