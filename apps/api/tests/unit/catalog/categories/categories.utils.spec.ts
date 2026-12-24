import { describe, expect, test } from '@jest/globals'
import { rethrowAsCategoryInUse } from '@/modules/catalog/categories/categories.utils'

describe('rethrowAsCategoryInUse', () => {
  test('passes on an error that is not about a used category', () => {
    const error = new Error('The database does not answer')

    expect(() => rethrowAsCategoryInUse(error)).toThrow(error)
  })
})
