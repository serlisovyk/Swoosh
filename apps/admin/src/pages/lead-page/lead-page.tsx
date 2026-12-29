import { useParams } from 'react-router'
import { LeadView, type LeadPageProps } from '@/features/leads'

export function LeadPage({ kind }: LeadPageProps) {
  const { id = '' } = useParams()

  return <LeadView key={`${kind} ${id}`} kind={kind} id={id} />
}
