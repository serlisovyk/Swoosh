import { SHOP_NAME } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import { SCHEMA_CONTEXT } from '@/shared/constants'
import { toAbsoluteUrl, toLinkImage } from '@/shared/utils'
import type { Article, ArticleData } from '../../types'

export function toArticleData(article: Article, slug: string): ArticleData {
  const { title, summary, cover, publishedAt } = article

  const coverUrl = toLinkImage(cover)?.url
  const published = publishedAt ? { datePublished: publishedAt } : {}

  return {
    '@context': SCHEMA_CONTEXT,
    '@type': 'BlogPosting',
    headline: title,
    description: summary,
    url: toAbsoluteUrl(ROUTES.ARTICLE(slug)),
    image: coverUrl ? [coverUrl] : [],
    ...published,
    author: { '@type': 'Organization', name: SHOP_NAME },
  }
}
