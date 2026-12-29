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
