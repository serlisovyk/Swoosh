import type { CartFieldsFragment } from '@/shared/graphql/generated'
import { RUNNER_PHOTO_SIZES } from './products.constants'

export const RUNNER_LINE: CartFieldsFragment['items'][number] = {
  __typename: 'CartItem',
  sizeId: 'black-41',
  name: 'Runner',
  slug: 'runner',
  color: 'Black',
  size: 41,
  price: 7900,
  quantity: 2,
  maxQuantity: 5,
  state: 'AVAILABLE',
  sum: 15800,
  photo: {
    __typename: 'CatalogPhoto',
    alt: 'A black runner from the side',
    sizes: RUNNER_PHOTO_SIZES.map((size) => ({
      __typename: 'PhotoSize',
      ...size,
    })),
  },
}

export const TRAINER_LINE: CartFieldsFragment['items'][number] = {
  ...RUNNER_LINE,
  sizeId: 'white-42',
  name: 'Trainer',
  slug: 'trainer',
  color: 'White',
  size: 42.5,
  price: 5000,
  quantity: 1,
  sum: 5000,
  photo: null,
}

export const CART: CartFieldsFragment = {
  __typename: 'Cart',
  items: [RUNNER_LINE, TRAINER_LINE],
  subtotal: 20800,
  discount: 0,
  total: 20800,
  promoCode: null,
}

export const EMPTY_CART: CartFieldsFragment = {
  __typename: 'Cart',
  items: [],
  subtotal: 0,
  discount: 0,
  total: 0,
  promoCode: null,
}
