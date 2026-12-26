import { cacheLife } from 'next/cache'
import { query, readOrNothing } from '@/shared/apollo/server'
import { DeliveryDocument } from '@/shared/graphql/generated'

async function readDelivery() {
  'use cache'

  cacheLife('minutes')

  const { data } = await query({ query: DeliveryDocument })

  return data?.delivery
}

export async function getDelivery() {
  return readOrNothing(readDelivery)
}
