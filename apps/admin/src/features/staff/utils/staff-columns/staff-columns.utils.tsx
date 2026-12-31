import type { TableColumn } from '@swoosh/ui'
import { ROLE_LABELS } from '@/shared/constants'
import { PersonCell } from '../../components/person-cell'
import type { StaffAccount, StaffColumnsParts } from '../../types'

export function createStaffColumns({
  userId,
}: StaffColumnsParts): TableColumn<StaffAccount>[] {
  return [
    {
      id: 'name',
      header: 'Name',
      hasLongWords: true,
      renderCell: ({ id, name, email }) => (
        <PersonCell name={name} email={email} isOwn={id === userId} />
      ),
    },
    {
      id: 'role',
      header: 'Role',
      renderCell: ({ role }) => ROLE_LABELS[role],
    },
  ]
}
