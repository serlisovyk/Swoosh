import { describe, expect, test } from '@jest/globals'
import { CategoriesDocument } from '@/shared/graphql/generated'
import { SNEAKERS } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()
const connection = mockConnection()

const { getCategories } = await import('./categories.api')

describe('getCategories', () => {
  test('gives the categories of the API and keeps them for minutes', async () => {
    query.mockResolvedValue({ data: { categories: [SNEAKERS] } })

    const categories = await getCategories()

    expect(categories).toEqual([SNEAKERS])
    expect(query).toHaveBeenCalledWith({ query: CategoriesDocument })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test('gives nothing when the API cannot be read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const categories = await getCategories()

    expect(categories).toBeUndefined()
    expect(connection).toHaveBeenCalled()
  })
})
