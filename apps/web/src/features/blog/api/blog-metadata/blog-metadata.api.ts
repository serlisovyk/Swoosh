import type { Metadata } from 'next'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'
import { createPageMetadata } from '@/shared/utils'
import { getBlogHref, readBlogAddress, toArticlesInput } from '../../utils'
import { BLOG_LINK, BLOG_TOPICS } from '../../constants'
import type { BlogScreenProps } from '../../types'
import { getArticles } from '../articles'

export async function getBlogMetadata(
  searchParams: BlogScreenProps['searchParams'],
): Promise<Metadata> {
  const address = readBlogAddress(await searchParams)

  const { topic, page } = address

  const name = topic
    ? `${BLOG_LINK.label}: ${BLOG_TOPICS[topic].label}`
    : BLOG_LINK.label
  const title = page > 1 ? `${name}, page ${page}` : name

  if (page > 1) {
    const articles = await getArticles(toArticlesInput(address))
    const isPastLastPage = articles?.items.length === 0

    if (isPastLastPage) return { ...HIDDEN_PAGE_METADATA, title }
  }

  return createPageMetadata({
    title,
    description: 'News, articles, tips and reviews about sneakers.',
    path: getBlogHref(address),
  })
}
