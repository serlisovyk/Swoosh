import { cacheLife } from 'next/cache'
import { queryForCache, readOrNothing } from '@/shared/apollo/server'
import { ProductFiltersDocument } from '@/shared/graphql/generated'

async function readProductFilters() {
  'use cache'

  cacheLife('minutes')

  const { data } = await queryForCache({ query: ProductFiltersDocument })

  return data?.productFilters
}

export async function getProductFilters() {
  return readOrNothing(readProductFilters)
}
