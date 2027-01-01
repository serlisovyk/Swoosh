import type { TableColumn } from '@swoosh/ui'
import { formatDateTime } from '@/shared/utils'
import { SubscriberActions } from '../../components/subscriber-actions'
import type { SubscriberColumnsParts, SubscriberRow } from '../../types'

export function createSubscriberColumns({
  onDelete,
}: SubscriberColumnsParts): TableColumn<SubscriberRow>[] {
  return [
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
    {
      id: 'actions',
      header: 'Actions',
      renderCell: (subscriber) => (
        <SubscriberActions subscriber={subscriber} onDelete={onDelete} />
      ),
    },
  ]
}
