import type { ProductDetails } from '@/features/products/types'
import { ProductGender } from '@/shared/graphql/generated'

type Color = ProductDetails['colors'][number]

export function createDetailsColor(
  name: string,
  hex: string,
  sizes: [size: number, stock: number][],
): Color {
  const id = `color-${name.toLowerCase()}`

  return {
    __typename: 'ProductColor',
    id,
    name,
    hex,
    sizes: sizes.map(([size, stock]) => ({
      __typename: 'ProductSize',
      id: `${id}-${size}`,
      size,
      stock,
    })),
  }
}

export function createProductDetails(
  changes: Partial<ProductDetails> = {},
): ProductDetails {
  return {
    __typename: 'Product',
    id: '0193a3a0-0000-7000-8000-000000000001',
    name: 'Trail Runner',
    slug: 'trail-runner',
    description: 'A pair for paths.',
    price: 12_990,
    oldPrice: null,
    material: null,
    gender: ProductGender.UNISEX,
    country: null,
    releaseYear: 2025,
    isHit: false,
    isNew: false,
    isWithdrawn: true,
    publishedAt: null,
    version: 1,
    category: {
      __typename: 'Category',
      id: 'category-running',
      name: 'Running',
    },
    photos: [],
    colors: [
      createDetailsColor('Black', '#000000', [
        [40, 0],
        [41, 0],
      ]),
      createDetailsColor('Sand', '#D8C7A3', [[42.5, 0]]),
    ],
    ...changes,
  }
}
