import { describe, expect, test } from '@jest/globals'
import type { ProductGender } from '@/modules/catalog/products'
import { toOfferedGenders } from '@/modules/catalog/products/catalog'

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
