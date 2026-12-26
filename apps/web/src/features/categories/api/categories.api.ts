import { cacheLife } from 'next/cache'
import { queryForCache, readOrNothing } from '@/shared/apollo/server'
import { CategoriesDocument } from '@/shared/graphql/generated'

async function readCategories() {
  'use cache'

  cacheLife('minutes')

  const { data } = await queryForCache({ query: CategoriesDocument })

  return data?.categories ?? []
}

export async function getCategories() {
  return readOrNothing(readCategories)
}
