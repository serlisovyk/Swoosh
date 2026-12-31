import { useRef } from 'react'
import { Page } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { RecordPending, RecordView } from '@/shared/record'
import { useArticle } from '../../hooks'
import type { ArticleViewProps } from '../../types'
import { ArticleEditor } from '../article-editor'
import { ArticleNotFound } from '../article-not-found'

export function ArticleView({ id }: ArticleViewProps) {
  const viewRef = useRef<HTMLDivElement>(null)

  const { base, article, setBase, isNotFound, errorMessage, retry } =
    useArticle(id)

  async function handleRetry() {
    viewRef.current?.focus()
    await retry()
  }

  if (isNotFound) {
    return <ArticleNotFound />
  }

  return (
    <RecordView ref={viewRef} listPath={ROUTES.BLOG} label="Back to the blog">
      {base && article && (
        <Page heading={article.title}>
          <ArticleEditor base={base} article={article} onBaseChange={setBase} />
        </Page>
      )}
      {!base && (
        <RecordPending
          heading="Article"
          errorMessage={errorMessage}
          onRetry={handleRetry}
        />
      )}
    </RecordView>
  )
}
