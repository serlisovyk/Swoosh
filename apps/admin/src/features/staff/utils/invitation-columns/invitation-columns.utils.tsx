import type { TableColumn } from '@swoosh/ui'
import { ROLE_LABELS } from '@/shared/constants'
import { InvitationActions } from '../../components/invitation-actions'
import { InvitationStateCell } from '../../components/invitation-state-cell'
import { PersonCell } from '../../components/person-cell'
import type { Invitation, InvitationColumnsParts } from '../../types'

export function createInvitationColumns({
  onResend,
  onCancel,
}: InvitationColumnsParts): TableColumn<Invitation>[] {
  return [
    {
      id: 'name',
      header: 'Name',
      hasLongWords: true,
      renderCell: ({ name, email }) => <PersonCell name={name} email={email} />,
    },
    {
      id: 'role',
      header: 'Role',
      renderCell: ({ role }) => ROLE_LABELS[role],
    },
    {
      id: 'state',
      header: 'State',
      renderCell: (invitation) => (
        <InvitationStateCell invitation={invitation} />
      ),
    },
    {
      id: 'actions',
      header: 'Actions',
      renderCell: (invitation) => (
        <InvitationActions
          invitation={invitation}
          onResend={onResend}
          onCancel={onCancel}
        />
      ),
    },
  ]
}
