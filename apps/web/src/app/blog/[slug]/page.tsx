import { ArticleScreen, getArticleMetadata } from '@/features/blog'
import type { RoutePageProps } from '@/shared/types'

export function generateMetadata({ params }: RoutePageProps<'ARTICLE'>) {
  return getArticleMetadata(params)
}

export default function ArticlePage({ params }: RoutePageProps<'ARTICLE'>) {
  return <ArticleScreen params={params} />
}
