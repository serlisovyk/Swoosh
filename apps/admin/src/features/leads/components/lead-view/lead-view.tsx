import { useIsGuest } from '@/shared/session'
import type { LeadViewProps } from '../../types'
import { LeadClosed } from './lead-closed'
import { LeadRecord } from './lead-record'

export function LeadView(props: LeadViewProps) {
  const isGuest = useIsGuest()

  if (isGuest) return <LeadClosed {...props} />

  return <LeadRecord {...props} />
}
