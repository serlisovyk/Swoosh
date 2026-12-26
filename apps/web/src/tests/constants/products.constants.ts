import type { ProductCardFragment } from '@/shared/graphql/generated'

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
