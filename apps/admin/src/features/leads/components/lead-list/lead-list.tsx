import type { LeadListProps } from '../../types'
import { LeadKindTabs } from './lead-kind-tabs'
import { LeadResults } from './lead-results'
import styles from './lead-list.module.css'

export function LeadList({ kind }: LeadListProps) {
  return (
    <div className={styles.list}>
      <LeadKindTabs kind={kind} />
      <LeadResults key={kind} kind={kind} />
    </div>
  )
}
