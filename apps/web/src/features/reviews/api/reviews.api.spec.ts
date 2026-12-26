import { describe, expect, test } from '@jest/globals'
import { ReviewsDocument } from '@/shared/graphql/generated'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()
const connection = mockConnection()

const { getFirstReviews } = await import('./reviews.api')

describe('getFirstReviews', () => {
  test('asks for the first page of the newest reviews', async () => {
    const reviews = { total: 0, items: [] }
    query.mockResolvedValue({ data: { reviews } })

    const read = await getFirstReviews('1')

    expect(read).toEqual(reviews)
    expect(query).toHaveBeenCalledWith({
      query: ReviewsDocument,
      variables: {
        input: { productId: '1', page: 1, pageSize: 5, sort: 'NEWEST' },
      },
    })
  })

  test('keeps them for less than the links of the photos live', async () => {
    query.mockResolvedValue({ data: {} })

    await getFirstReviews('1')

    expect(cacheLife).toHaveBeenLastCalledWith({
      stale: 300,
      revalidate: 60,
      expire: 300,
    })
  })

  test('gives nothing when the API cannot be reached', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const read = await getFirstReviews('1')

    expect(read).toBeUndefined()
    expect(connection).toHaveBeenCalled()
  })
})
