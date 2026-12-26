import type {
  ProductCardFragment,
  ProductQuery,
} from '@/shared/graphql/generated'
import { PRODUCT_RATING } from './reviews.constants'

export const RUNNER_PHOTO_SIZES = [
  { url: 'http://localhost:8334/runner-360.webp', width: 360 },
  { url: 'http://localhost:8334/runner-768.webp', width: 768 },
  { url: 'http://localhost:8334/runner-1920.webp', width: 1920 },
]

export const RUNNER: ProductCardFragment = {
  __typename: 'CatalogProduct',
  id: '1',
  slug: 'runner',
  name: 'Runner',
  gender: 'WOMEN',
  price: 7900,
  oldPrice: null,
  discountPercent: 0,
  isNew: false,
  isHit: false,
  isInStock: true,
  colors: [
    { __typename: 'CatalogColor', name: 'Black', hex: '#000000' },
    { __typename: 'CatalogColor', name: 'White', hex: '#ffffff' },
  ],
  photos: [
    {
      __typename: 'CatalogPhoto',
      alt: 'A black runner from the side',
      sizes: RUNNER_PHOTO_SIZES.map((size) => ({
        __typename: 'PhotoSize',
        ...size,
      })),
    },
  ],
}

export const RUNNER_PRODUCT: NonNullable<ProductQuery['product']> = {
  __typename: 'Product',
  id: '1',
  name: 'Runner',
  description: 'A light pair for long runs.',
  gender: 'WOMEN',
  price: 7900,
  oldPrice: null,
  discountPercent: 0,
  isNew: false,
  isHit: false,
  isWithdrawn: false,
  rating: PRODUCT_RATING,
  country: 'Portugal',
  material: 'Knit',
  releaseYear: 2025,
  category: {
    __typename: 'Category',
    id: '1',
    name: 'Sneakers',
    slug: 'sneakers',
  },
  colors: [
    {
      __typename: 'ProductColor',
      name: 'Black',
      hex: '#000000',
      sizes: [
        { __typename: 'ProductSize', id: 'black-41', size: 41, stock: 2 },
        { __typename: 'ProductSize', id: 'black-42', size: 42, stock: 0 },
        { __typename: 'ProductSize', id: 'black-43', size: 43, stock: 1 },
      ],
    },
    {
      __typename: 'ProductColor',
      name: 'White',
      hex: '#ffffff',
      sizes: [
        { __typename: 'ProductSize', id: 'white-41', size: 41, stock: 0 },
        { __typename: 'ProductSize', id: 'white-42', size: 42, stock: 1 },
        { __typename: 'ProductSize', id: 'white-43', size: 43, stock: 4 },
      ],
    },
  ],
  photos: ['from the side', 'from above'].map((view) => ({
    __typename: 'ProductPhoto',
    fileId: view,
    alt: `A black runner ${view}`,
    sizes: RUNNER_PHOTO_SIZES.map((size) => ({
      __typename: 'PhotoSize',
      ...size,
    })),
  })),
}
