import { useRef } from 'react'
import { RecordNotFound, RecordPending, RecordView } from '@/shared/record'
import { useLeadQuery } from '../../../queries'
import { LEAD_KINDS } from '../../../constants'
import type { LeadViewProps } from '../../../types'
import { LeadContent } from './lead-content'

export function LeadRecord({ kind, id }: LeadViewProps) {
  const viewRef = useRef<HTMLDivElement>(null)
  const { lead, isNotFound, errorMessage, retry } = useLeadQuery({ kind, id })

  const { heading, listName, listPath } = LEAD_KINDS[kind]

  async function handleRetry() {
    viewRef.current?.focus()
    await retry()
  }

  if (isNotFound) {
    return (
      <RecordNotFound
        heading={`${heading} not found`}
        href={listPath}
        linkLabel={`Go to ${listName}`}
      />
    )
  }

  return (
    <RecordView ref={viewRef} listPath={listPath} label={`Back to ${listName}`}>
      {lead && <LeadContent kind={kind} lead={lead} onGone={retry} />}
      {!lead && (
        <RecordPending
          heading={heading}
          errorMessage={errorMessage}
          onRetry={handleRetry}
        />
      )}
    </RecordView>
  )
}
