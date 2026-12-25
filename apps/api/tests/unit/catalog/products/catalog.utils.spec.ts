import { describe, expect, test } from '@jest/globals'
import { toOfferedGenders } from '@/modules/catalog/products/catalog/catalog.utils'
import type { ProductGender } from '@/modules/catalog/products/products.types'

describe('toOfferedGenders', () => {
  test.each<[ProductGender[], ProductGender[]]>([
    [[], []],
    [['MEN'], ['MEN']],
    [['WOMEN'], ['WOMEN']],
    [['KIDS'], ['KIDS']],
    [['UNISEX'], ['MEN', 'WOMEN']],
    [
      ['UNISEX', 'KIDS', 'WOMEN', 'MEN'],
      ['MEN', 'WOMEN', 'KIDS'],
    ],
  ])('of products for %j offers %j', (stored, offered) => {
    expect(toOfferedGenders(stored)).toEqual(offered)
  })
})
