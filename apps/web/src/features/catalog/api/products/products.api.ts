import { cacheLife } from 'next/cache'
import { queryForCache, readOrNothing } from '@/shared/apollo/server'
import { CatalogProductsDocument } from '@/shared/graphql/generated'
import type { ProductsInput } from '@/shared/graphql/generated'
import { EMPTY_CATALOG_PAGE } from '../../constants'

async function readProducts(input: ProductsInput) {
  'use cache'

  cacheLife('minutes')

  const { data } = await queryForCache({
    query: CatalogProductsDocument,
    variables: { input },
  })

  return data?.products ?? EMPTY_CATALOG_PAGE
}

export async function getProducts(input: ProductsInput) {
  return readOrNothing(() => readProducts(input))
}
