import { cacheLife } from 'next/cache'
import { query, readOrNothing } from '@/shared/apollo/server'
import { ProductFiltersDocument } from '@/shared/graphql/generated'

async function readProductFilters() {
  'use cache'

  cacheLife('minutes')

  const { data } = await query({ query: ProductFiltersDocument })

  return data?.productFilters
}

export async function getProductFilters() {
  return readOrNothing(readProductFilters)
}
