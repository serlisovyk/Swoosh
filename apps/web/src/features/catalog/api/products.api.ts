import { cacheLife } from 'next/cache'
import { query, readOrNothing } from '@/shared/apollo/server'
import { CatalogProductsDocument } from '@/shared/graphql/generated'
import type { ProductsInput } from '@/shared/graphql/generated'

async function readProducts(input: ProductsInput) {
  'use cache'

  cacheLife('minutes')

  const { data } = await query({
    query: CatalogProductsDocument,
    variables: { input },
  })

  return data?.products ?? { total: 0, items: [] }
}

export async function getProducts(input: ProductsInput) {
  return readOrNothing(() => readProducts(input))
}
