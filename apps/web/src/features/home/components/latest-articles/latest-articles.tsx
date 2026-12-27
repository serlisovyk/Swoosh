import { Suspense } from 'react'
import { LatestArticlesSkeleton } from './latest-articles-skeleton'
import { RecentArticles } from './recent-articles'

export function LatestArticles() {
  return (
    <Suspense fallback={<LatestArticlesSkeleton />}>
      <RecentArticles />
    </Suspense>
  )
}
