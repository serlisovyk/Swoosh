import { Suspense } from 'react'
import { Heading } from '@swoosh/ui'
import { PageBreadcrumbs } from '@/shared/components'
import { HOME_LINK } from '@/shared/constants'
import type { BlogScreenProps } from '../../types'
import { ArticleGridSkeleton } from '../article-grid-skeleton'
import { BlogContent } from '../blog-content'
import styles from './blog-screen.module.css'

export function BlogScreen({ searchParams }: BlogScreenProps) {
  return (
    <div className={styles.screen}>
      <PageBreadcrumbs links={[HOME_LINK]} current="Blog" />
      <Heading level={1}>Blog</Heading>
      <Suspense fallback={<ArticleGridSkeleton />}>
        <BlogContent searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
