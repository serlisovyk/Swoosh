import { describe, expect, test } from '@jest/globals'
import { CategoriesDocument } from '@/shared/graphql/generated'
import { mockCacheLife, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()

const { queryForCache } = await import('./query-for-cache.utils')

describe('queryForCache', () => {
  test('gives the answer of the API and leaves its lifetime alone', async () => {
    const answer = { data: { categories: [] } }
    query.mockResolvedValue(answer)

    const read = await queryForCache({ query: CategoriesDocument })

    expect(read).toBe(answer)
    expect(cacheLife).not.toHaveBeenCalled()
  })

  test('lets no failed read be kept', async () => {
    const failure = new TypeError('fetch failed')
    query.mockRejectedValue(failure)

    const read = queryForCache({ query: CategoriesDocument })

    await expect(read).rejects.toBe(failure)
    expect(cacheLife).toHaveBeenCalledWith({ revalidate: 0 })
  })
})
