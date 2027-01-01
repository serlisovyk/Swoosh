import { cacheLife } from 'next/cache'
import { queryForCache, readOrNothing } from '@/shared/apollo/server'
import { ShopContactsDocument } from '@/shared/graphql/generated'

async function readShopContacts() {
  'use cache'

  cacheLife('minutes')

  const { data } = await queryForCache({ query: ShopContactsDocument })

  return data?.shopContacts
}

export async function getShopContacts() {
  return readOrNothing(readShopContacts)
}
