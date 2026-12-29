import type { TableColumn } from '@swoosh/ui'
import { formatDateTime } from '@/shared/utils'
import { ContactsCell } from '../components/contacts-cell'
import { MessageCell } from '../components/message-cell'
import { NameCell } from '../components/name-cell'
import { StatusCell } from '../components/status-cell'
import type { LeadKind, LeadRow } from '../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function createLeadColumns(kind: LeadKind): TableColumn<LeadRow>[] {
  return [
    {
      id: 'received',
      header: 'Received',
      renderCell: (lead) => (
        <span className={styles.date}>{formatDateTime(lead.createdAt)}</span>
      ),
    },
    {
      id: 'name',
      header: 'Name',
      hasLongWords: true,
      renderCell: (lead) => <NameCell kind={kind} lead={lead} />,
    },
    {
      id: 'contacts',
      header: 'Contacts',
      hasLongWords: true,
      renderCell: (lead) => <ContactsCell lead={lead} />,
    },
    {
      id: 'message',
      header: 'Message',
      hasLongWords: true,
      renderCell: (lead) => <MessageCell lead={lead} />,
    },
    {
      id: 'status',
      header: 'Status',
      renderCell: (lead) => <StatusCell lead={lead} />,
    },
  ]
}
