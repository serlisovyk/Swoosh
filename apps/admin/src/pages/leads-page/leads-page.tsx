import { LeadList, type LeadListProps } from '@/features/leads'
import { Page } from '@/shared/components'

export function LeadsPage({ kind }: LeadListProps) {
  return (
    <Page heading="Leads">
      <LeadList key={kind} kind={kind} />
    </Page>
  )
}
