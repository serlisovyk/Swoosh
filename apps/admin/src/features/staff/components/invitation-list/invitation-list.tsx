import { createInvitationColumns } from '../../utils/invitation-columns'
import type { InvitationListProps } from '../../types'
import { TitledTable } from '../titled-table'

export function InvitationList({
  rows,
  isLoading,
  errorMessage,
  onRetry,
}: InvitationListProps) {
  const columns = createInvitationColumns()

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
