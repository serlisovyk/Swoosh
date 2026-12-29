import { registerEnumType } from '@nestjs/graphql'

export const PRODUCT_GENDER = {
  MEN: 'MEN',
  WOMEN: 'WOMEN',
  KIDS: 'KIDS',
  UNISEX: 'UNISEX',
} as const

export type ProductGender = (typeof PRODUCT_GENDER)[keyof typeof PRODUCT_GENDER]

registerEnumType(PRODUCT_GENDER, {
  name: 'ProductGender',
  description: 'Whom a pair is made for',
  valuesMap: {
    UNISEX: { description: 'For adults, both men and women' },
  },
})

export const STOCK_LEVEL = {
  IN_STOCK: 'IN_STOCK',
  LOW: 'LOW',
  SOLD_OUT: 'SOLD_OUT',
} as const

export type StockLevel = (typeof STOCK_LEVEL)[keyof typeof STOCK_LEVEL]

registerEnumType(STOCK_LEVEL, {
  name: 'StockLevel',
  description:
    'How many pairs of a product are left, of all its sizes and colors together',
  valuesMap: {
    IN_STOCK: { description: '1 or more, so LOW ones too' },
    LOW: { description: 'From 1 to 10' },
    SOLD_OUT: { description: 'None' },
  },
})

export const ADMIN_PRODUCT_SORT = {
  NAME_ASC: 'NAME_ASC',
  NAME_DESC: 'NAME_DESC',
  PRICE_ASC: 'PRICE_ASC',
  PRICE_DESC: 'PRICE_DESC',
  STOCK_ASC: 'STOCK_ASC',
  STOCK_DESC: 'STOCK_DESC',
} as const

export type AdminProductSort =
  (typeof ADMIN_PRODUCT_SORT)[keyof typeof ADMIN_PRODUCT_SORT]

registerEnumType(ADMIN_PRODUCT_SORT, {
  name: 'AdminProductSort',
  description:
    'The order of the list of products for the staff; equal products go the newest first',
  valuesMap: {
    NAME_ASC: { description: 'By name from A to Z, in any case of letters' },
    NAME_DESC: { description: 'By name from Z to A, in any case of letters' },
    PRICE_ASC: { description: 'The lowest price to pay first' },
    PRICE_DESC: { description: 'The highest price to pay first' },
    STOCK_ASC: {
      description: 'The fewest pairs of all sizes and colors together first',
    },
    STOCK_DESC: {
      description: 'The most pairs of all sizes and colors together first',
    },
  },
})
