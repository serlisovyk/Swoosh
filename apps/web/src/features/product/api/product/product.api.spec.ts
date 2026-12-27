import { CombinedGraphQLErrors } from '@apollo/client'
import { describe, expect, test } from '@jest/globals'
import { ProductDocument } from '@/shared/graphql/generated'
import { RUNNER_PRODUCT } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()
const connection = mockConnection()

const { getProduct } = await import('./product.api')

function apiError(code: string) {
  return new CombinedGraphQLErrors({
    errors: [{ message: 'Refused', extensions: { code } }],
  })
}

describe('getProduct', () => {
  test('gives the product of the address and keeps it for minutes', async () => {
    query.mockResolvedValue({ data: { product: RUNNER_PRODUCT } })

    const read = await getProduct('runner')

    expect(read).toEqual(RUNNER_PRODUCT)
    expect(query).toHaveBeenCalledWith({
      query: ProductDocument,
      variables: { slug: 'runner' },
    })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test.each(['NOT_FOUND', 'VALIDATION_FAILED'])(
    'leads to the 404 page when the API answers %s',
    async (code) => {
      query.mockRejectedValue(apiError(code))

      const read = getProduct('runner')

      await expect(read).rejects.toThrow('NEXT_HTTP_ERROR_FALLBACK;404')
    },
  )

  test.each(['INTERNAL', 'TOO_MANY_REQUESTS'])(
    'gives nothing when the API answers %s',
    async (code) => {
      query.mockRejectedValue(apiError(code))

      const read = await getProduct('runner')

      expect(read).toBeUndefined()
      expect(connection).toHaveBeenCalled()
    },
  )

  test('gives nothing when the API cannot be reached', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const read = await getProduct('runner')

    expect(read).toBeUndefined()
  })
})
