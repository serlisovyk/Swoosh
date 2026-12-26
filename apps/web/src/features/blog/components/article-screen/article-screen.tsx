import { Suspense } from 'react'
import type { ArticleScreenProps } from '../../types'
import { ArticleContent } from '../article-content'
import { ArticlePageSkeleton } from '../article-page-skeleton'
import styles from './article-screen.module.css'

export function ArticleScreen({ params }: ArticleScreenProps) {
  return (
    <div className={styles.screen}>
      <Suspense fallback={<ArticlePageSkeleton />}>
        <ArticleContent params={params} />
      </Suspense>
    </div>
  )
}
