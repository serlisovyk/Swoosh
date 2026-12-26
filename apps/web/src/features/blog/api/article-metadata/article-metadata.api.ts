import type { Metadata } from 'next'
import type { ArticleScreenProps } from '../../types'
import { getArticle } from '../article'

export async function getArticleMetadata(
  params: ArticleScreenProps['params'],
): Promise<Metadata> {
  const { slug } = await params

  const article = await getArticle(slug)

  if (!article) return {}

  return { title: article.title }
}
