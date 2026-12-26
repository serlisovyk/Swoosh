import { describe, expect, test } from '@jest/globals'
import { DeliveryDocument } from '@/shared/graphql/generated'
import { DELIVERY } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()
const connection = mockConnection()

const { getDelivery } = await import('./delivery.api')

describe('getDelivery', () => {
  test('gives the delivery of the API and keeps it for minutes', async () => {
    query.mockResolvedValue({ data: { delivery: DELIVERY } })

    const delivery = await getDelivery()

    expect(delivery).toEqual(DELIVERY)
    expect(query).toHaveBeenCalledWith({ query: DeliveryDocument })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test('gives nothing when the API cannot be read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const delivery = await getDelivery()

    expect(delivery).toBeUndefined()
    expect(connection).toHaveBeenCalled()
  })
})
