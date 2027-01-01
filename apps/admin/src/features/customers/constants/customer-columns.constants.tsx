import type { TableColumn } from '@swoosh/ui'
import { formatDateTime } from '@/shared/utils'
import { EmailCell } from '../components/email-cell'
import { NameCell } from '../components/name-cell'
import type { CustomerRow } from '../types'

export const CUSTOMER_COLUMNS: TableColumn<CustomerRow>[] = [
  {
    id: 'customer',
    header: 'Customer',
    hasLongWords: true,
    renderCell: (customer) => <NameCell customer={customer} />,
  },
  {
    id: 'email',
    header: 'Email',
    hasLongWords: true,
    renderCell: (customer) => <EmailCell customer={customer} />,
  },
  {
    id: 'registered',
    header: 'Registered',
    renderCell: ({ createdAt }) => formatDateTime(createdAt),
  },
]
