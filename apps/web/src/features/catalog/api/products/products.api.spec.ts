import { describe, expect, test } from '@jest/globals'
import { CatalogProductsDocument } from '@/shared/graphql/generated'
import { RUNNER } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()
const connection = mockConnection()

const { getProducts } = await import('./products.api')

const INPUT = { page: 2, pageSize: 9, isNew: true }

describe('getProducts', () => {
  test('gives the page of the API and keeps it for minutes', async () => {
    const products = { total: 10, items: [RUNNER] }
    query.mockResolvedValue({ data: { products } })

    const read = await getProducts(INPUT)

    expect(read).toEqual(products)
    expect(query).toHaveBeenCalledWith({
      query: CatalogProductsDocument,
      variables: { input: INPUT },
    })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test('gives nothing when the API cannot be read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const read = await getProducts(INPUT)

    expect(read).toBeUndefined()
    expect(connection).toHaveBeenCalled()
  })
})
