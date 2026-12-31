import {
  ENDED_INVITATION_TEXT,
  INVITATION_DAY_FORMAT,
  INVITATION_TIME_FORMAT,
} from '../../constants'
import type { InvitationState } from '../../types'

export function toInvitationState(expiresAt: string): InvitationState {
  const end = new Date(expiresAt)

  if (end <= new Date()) return { isEnded: true, text: ENDED_INVITATION_TEXT }

  const day = INVITATION_DAY_FORMAT.format(end)
  const time = INVITATION_TIME_FORMAT.format(end)

  return { isEnded: false, text: `Waiting until ${day}, ${time}` }
}
