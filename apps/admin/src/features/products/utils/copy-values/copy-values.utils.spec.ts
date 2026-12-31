import { describe, expect, test } from '@jest/globals'
import { createProductDetails } from '@/tests/utils'
import { toCopyValues } from './copy-values.utils'

describe('toCopyValues', () => {
  test('takes what describes the pair', () => {
    const source = createProductDetails({
      oldPrice: 15_900,
      isNew: true,
      isHit: true,
      material: 'Mesh',
      country: 'Atlantis',
      releaseYear: 2026,
    })

    expect(toCopyValues(source)).toEqual({
      name: 'Trail Runner',
      slug: '',
      description: 'A pair for paths.',
      categoryId: 'category-running',
      gender: 'UNISEX',
      price: '129.90',
      oldPrice: '159',
      isNew: true,
      isHit: true,
      colors: [
        { colorId: '', name: 'Black', hex: '#000000', sizes: '40, 41' },
        { colorId: '', name: 'Sand', hex: '#d8c7a3', sizes: '42.5' },
      ],
      material: 'Mesh',
      country: 'Atlantis',
      releaseYear: '2026',
    })
  })
})
