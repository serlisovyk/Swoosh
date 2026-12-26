import { cacheLife } from 'next/cache'
import { notFound } from 'next/navigation'
import { toApiFailure } from '@/shared/apollo'
import { queryForCache, readOrNothing } from '@/shared/apollo/server'
import { ArticleDocument } from '@/shared/graphql/generated'
import { NO_ARTICLE_CODES } from '../../constants'

async function readArticle(slug: string) {
  'use cache'

  cacheLife('minutes')

  try {
    const { data } = await queryForCache({
      query: ArticleDocument,
      variables: { slug },
    })

    return data?.article
  } catch (error) {
    const { code } = toApiFailure(error)

    if (NO_ARTICLE_CODES.includes(code)) notFound()

    throw error
  }
}

export async function getArticle(slug: string) {
  return readOrNothing(() => readArticle(slug))
}
