import type { Metadata } from 'next'
import { SITE_PAGE } from '@swoosh/shared'
import { HIDDEN_PAGE_METADATA } from '@/shared/config'
import { getPageTexts } from '@/shared/page-titles'
import { createPageMetadata } from '@/shared/utils'
import { getBlogHref, readBlogAddress, toArticlesInput } from '../../utils'
import { BLOG_LINK, BLOG_TOPICS } from '../../constants'
import type { BlogScreenProps } from '../../types'
import { getArticles } from '../articles'

export async function getBlogMetadata(
  searchParams: BlogScreenProps['searchParams'],
): Promise<Metadata> {
  const query = await searchParams

  const address = readBlogAddress(query)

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

  const isPlainBlog = !topic && page === 1

  const blogTexts = await getPageTexts(SITE_PAGE.BLOG)

  return createPageMetadata({
    title: isPlainBlog ? blogTexts.title : title,
    description: blogTexts.description,
    path: getBlogHref(address),
  })
}
