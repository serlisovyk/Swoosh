import { SubjectHistory } from '@/features/journal'
import { Page } from '@/shared/components'
import {
  RecordColumns,
  RecordContacts,
  RecordHead,
  RecordSection,
  RecordText,
} from '@/shared/record'
import { formatDateTime } from '@/shared/utils'
import { LEAD_KINDS } from '../../../../constants'
import type { LeadStatusProps } from '../../../../types'
import { LeadNote } from './lead-note'
import { LeadRemoval } from './lead-removal'
import { LeadStatus } from './lead-status'
import styles from './lead-content.module.css'

export function LeadContent({ kind, lead, onGone }: LeadStatusProps) {
  const { id, createdAt, status, name, email, message, noteVersion } = lead

  const phone = 'phone' in lead ? lead.phone : undefined

  return (
    <Page heading={LEAD_KINDS[kind].heading}>
      <RecordHead>
        <p className={styles.received}>Received {formatDateTime(createdAt)}</p>
        <div className={styles.actions}>
          <LeadStatus kind={kind} lead={lead} onGone={onGone} />
          <LeadRemoval kind={kind} lead={lead} />
        </div>
      </RecordHead>
      <RecordColumns
        main={
          <>
            <RecordSection title="Message">
              <RecordText>{message ?? 'No message'}</RecordText>
            </RecordSection>
            <RecordSection title="History">
              <SubjectHistory key={`${status} ${noteVersion}`} subjectId={id} />
            </RecordSection>
          </>
        }
        side={
          <>
            <RecordSection title="Contacts">
              <RecordContacts name={name} email={email} phone={phone} />
            </RecordSection>
            <LeadNote kind={kind} lead={lead} />
          </>
        }
      />
    </Page>
  )
}
