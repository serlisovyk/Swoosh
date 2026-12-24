import { describe, expect, test } from '@jest/globals'
import { toShortName } from '@/modules/catalog/reviews/reviews.utils'

describe('toShortName', () => {
  test.each([
    ['Jane Doe', 'Jane D.'],
    ['  jane   öberg  ', 'jane Ö.'],
    ['John Adam Smith', 'John S.'],
    ['Jane\u00a0Doe', 'Jane D.'],
    ['Jane', 'Jane'],
    ['   ', null],
    [null, null],
  ])('shows %j as %j', (name, shown) => {
    expect(toShortName(name)).toBe(shown)
  })
})
