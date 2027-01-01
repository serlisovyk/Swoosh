import { describe, expect, test } from '@jest/globals'
import { ShopContactsDocument } from '@/shared/graphql/generated'
import { SHOP_CONTACTS } from '@/tests/constants'
import { mockCacheLife, mockConnection, mockQuery } from '@/tests/utils'

const query = mockQuery()
const cacheLife = mockCacheLife()
const connection = mockConnection()

const { getShopContacts } = await import('./shop-contacts.api')

describe('getShopContacts', () => {
  test('gives the contacts of the API and keeps them for minutes', async () => {
    query.mockResolvedValue({ data: { shopContacts: SHOP_CONTACTS } })

    const contacts = await getShopContacts()

    expect(contacts).toEqual(SHOP_CONTACTS)
    expect(query).toHaveBeenCalledWith({ query: ShopContactsDocument })
    expect(cacheLife).toHaveBeenCalledWith('minutes')
  })

  test('gives nothing when the API cannot be read', async () => {
    query.mockRejectedValue(new TypeError('fetch failed'))

    const contacts = await getShopContacts()

    expect(contacts).toBeUndefined()
    expect(connection).toHaveBeenCalled()
  })
})
