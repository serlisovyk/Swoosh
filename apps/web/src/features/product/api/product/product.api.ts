import { cacheLife } from 'next/cache'
import { notFound } from 'next/navigation'
import { toApiFailure } from '@/shared/apollo'
import { queryForCache, readOrNothing } from '@/shared/apollo/server'
import { ProductDocument } from '@/shared/graphql/generated'
import { NO_PRODUCT_CODES } from '../../constants'

async function readProduct(slug: string) {
  'use cache'

  cacheLife('minutes')

  try {
    const { data } = await queryForCache({
      query: ProductDocument,
      variables: { slug },
    })

    return data?.product
  } catch (error) {
    const { code } = toApiFailure(error)

    if (NO_PRODUCT_CODES.includes(code)) notFound()

    throw error
  }
}

export async function getProduct(slug: string) {
  return readOrNothing(() => readProduct(slug))
}
