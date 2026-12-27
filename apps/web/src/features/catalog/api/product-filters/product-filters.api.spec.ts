import { describe, expect, test } from '@jest/globals'
import { ProductFiltersDocument } from '@/shared/graphql/generated'
import { PRODUCT_FILTERS } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()
const connection = mockConnection()

const { getProductFilters } = await import('./product-filters.api')

describe('getProductFilters', () => {
  test('gives the values of the API and keeps them for minutes', async () => {
    query.mockResolvedValue({ data: { productFilters: PRODUCT_FILTERS } })

    const read = await getProductFilters()

    expect(read).toEqual(PRODUCT_FILTERS)
    expect(query).toHaveBeenCalledWith({ query: ProductFiltersDocument })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test('gives nothing when the API cannot be read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const read = await getProductFilters()

    expect(read).toBeUndefined()
    expect(connection).toHaveBeenCalled()
  })
})
