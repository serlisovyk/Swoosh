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
