import { Page } from '@/shared/components'
import { RecordView } from '@/shared/record'
import { LEAD_KINDS } from '../../../constants'
import type { LeadViewProps } from '../../../types'

export function LeadClosed({ kind }: LeadViewProps) {
  const { heading, listName, listPath } = LEAD_KINDS[kind]

  return (
    <RecordView listPath={listPath} label={`Back to ${listName}`}>
      <Page heading={heading}>
        <p>A request is for the staff only.</p>
      </Page>
    </RecordView>
  )
}
