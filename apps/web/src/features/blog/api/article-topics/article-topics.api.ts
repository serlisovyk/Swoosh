import { cacheLife } from 'next/cache'
import { queryForCache, readOrNothing } from '@/shared/apollo/server'
import { ArticleTopicsDocument } from '@/shared/graphql/generated'

async function readArticleTopics() {
  'use cache'

  cacheLife('minutes')

  const { data } = await queryForCache({ query: ArticleTopicsDocument })

  return data?.articleTopics
}

export async function getArticleTopics() {
  return readOrNothing(readArticleTopics)
}
