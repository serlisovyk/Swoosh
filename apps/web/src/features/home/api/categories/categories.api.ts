import { cacheLife } from 'next/cache'
import { query, readOrNothing } from '@/shared/apollo/server'
import { CategoriesDocument } from '@/shared/graphql/generated'

async function readCategories() {
  'use cache'

  cacheLife('minutes')

  const { data } = await query({ query: CategoriesDocument })

  return data?.categories ?? []
}

export async function getCategories() {
  return readOrNothing(readCategories)
}
