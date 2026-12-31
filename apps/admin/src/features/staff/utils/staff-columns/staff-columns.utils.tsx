import type { TableColumn } from '@swoosh/ui'
import { ROLE_LABELS } from '@/shared/constants'
import { PersonCell } from '../../components/person-cell'
import { StaffActions } from '../../components/staff-actions'
import type { StaffAccount, StaffColumnsParts } from '../../types'

export function createStaffColumns({
  userId,
  onChangeRole,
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
    {
      id: 'actions',
      header: 'Actions',
      renderCell: (account) => (
        <StaffActions account={account} onChangeRole={onChangeRole} />
      ),
    },
  ]
}
