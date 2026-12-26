import { cacheLife } from 'next/cache'
import { queryForCache, readOrNothing } from '@/shared/apollo/server'
import { ArticlesDocument } from '@/shared/graphql/generated'
import type { ArticlesInput } from '@/shared/graphql/generated'
import { EMPTY_ARTICLES_PAGE } from '../../constants'

async function readArticles(input: ArticlesInput) {
  'use cache'

  cacheLife('minutes')

  const { data } = await queryForCache({
    query: ArticlesDocument,
    variables: { input },
  })

  return data?.articles ?? EMPTY_ARTICLES_PAGE
}

export async function getArticles(input: ArticlesInput) {
  return readOrNothing(() => readArticles(input))
}
