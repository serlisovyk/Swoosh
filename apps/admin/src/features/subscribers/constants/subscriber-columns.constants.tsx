import type { TableColumn } from '@swoosh/ui'
import { formatDateTime } from '@/shared/utils'
import type { SubscriberRow } from '../types'

export const SUBSCRIBER_COLUMNS: TableColumn<SubscriberRow>[] = [
  {
    id: 'email',
    header: 'Email',
    hasLongWords: true,
    renderCell: ({ email }) => email,
  },
  {
    id: 'subscribed',
    header: 'Subscribed',
    renderCell: ({ createdAt }) => formatDateTime(createdAt),
  },
]
