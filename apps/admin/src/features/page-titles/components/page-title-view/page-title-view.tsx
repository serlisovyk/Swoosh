import { useRef } from 'react'
import { Page } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { RecordPending, RecordView } from '@/shared/record'
import { usePageTitlesQuery } from '../../queries'
import { SITE_PAGE_DETAILS } from '../../constants'
import type { PageTitleViewProps } from '../../types'
import { PageTitleEditor } from '../page-title-editor'

export function PageTitleView({ page }: PageTitleViewProps) {
  const viewRef = useRef<HTMLDivElement>(null)

  const { pageTitles, errorMessage, reload } = usePageTitlesQuery()

  const pageTitle = pageTitles?.find((candidate) => candidate.page === page)
  const { name } = SITE_PAGE_DETAILS[page]

  async function handleRetry() {
    viewRef.current?.focus()
    await reload()
  }

  return (
    <RecordView
      ref={viewRef}
      listPath={ROUTES.PAGE_TITLES}
      label="Back to page titles"
    >
      {pageTitle && (
        <Page heading={name}>
          <PageTitleEditor pageTitle={pageTitle} />
        </Page>
      )}
      {!pageTitle && (
        <RecordPending
          heading={name}
          errorMessage={errorMessage}
          onRetry={handleRetry}
        />
      )}
    </RecordView>
  )
}
