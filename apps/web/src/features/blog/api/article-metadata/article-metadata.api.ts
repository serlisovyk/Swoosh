import type { Metadata } from 'next'
import { ROUTES } from '@/shared/config'
import { createPageMetadata, toLinkImage } from '@/shared/utils'
import type { ArticleScreenProps } from '../../types'
import { getArticle } from '../article'

export async function getArticleMetadata(
  params: ArticleScreenProps['params'],
): Promise<Metadata> {
  const { slug } = await params

  const article = await getArticle(slug)

  if (!article) return {}

  const { title, summary, cover } = article

  return createPageMetadata({
    title,
    description: summary,
    path: ROUTES.ARTICLE(slug),
    image: toLinkImage(cover),
  })
}
