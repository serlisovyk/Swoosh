import { StatusDot } from '@/shared/components'
import { toInvitationState } from '../../utils/invitation-state'
import type { InvitationCellProps } from '../../types'

export function InvitationStateCell({ invitation }: InvitationCellProps) {
  const { isEnded, text } = toInvitationState(invitation.expiresAt)

  return <StatusDot tone={isEnded ? 'grey' : 'orange'}>{text}</StatusDot>
}
