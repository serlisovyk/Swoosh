import { createInvitationColumns } from '../../utils/invitation-columns'
import type { InvitationListProps } from '../../types'
import { TitledTable } from '../titled-table'

export function InvitationList({
  rows,
  isLoading,
  errorMessage,
  onRetry,
  onResend,
  onCancel,
}: InvitationListProps) {
  const columns = createInvitationColumns({ onResend, onCancel })

  return (
    <TitledTable
      title="Invitations"
      columns={columns}
      rows={rows}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onRetry={onRetry}
    />
  )
}
