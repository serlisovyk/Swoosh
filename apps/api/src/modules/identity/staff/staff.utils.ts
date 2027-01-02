import type { RoleChange } from '@/modules/identity/users'
import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  type NewJournalEntry,
} from '@/modules/platform/journal'
import { hashToken } from '@/shared/utils'
import type { StaffInvitation } from './staff.models'
import { INVITATION_LIFETIME_MS } from './staff.constants'
import type { InvitationLink } from './staff.types'

export function toJoiningEntry({
  user,
  previousRole,
}: RoleChange): NewJournalEntry {
  const { id: subjectId, name, email, role } = user

  const changes =
    role === previousRole
      ? []
      : [{ field: JOURNAL_FIELD.ROLE, before: previousRole, after: role }]

  return {
    action: JOURNAL_ACTION.STAFF_JOINED,
    subjectId,
    subjectName: name ?? email,
    changes,
  }
}

export function toInvitationLink(token: string): InvitationLink {
  const expiresAt = new Date(Date.now() + INVITATION_LIFETIME_MS)

  return { tokenHash: hashToken(token), expiresAt }
}

export function toInvitationEntry({
  id,
  name,
  email,
  role,
}: StaffInvitation): NewJournalEntry {
  return {
    action: JOURNAL_ACTION.STAFF_INVITED,
    subjectId: id,
    subjectName: name,
    changes: [
      { field: JOURNAL_FIELD.EMAIL, before: null, after: email },
      { field: JOURNAL_FIELD.ROLE, before: null, after: role },
    ],
  }
}

export function toResendingEntry({
  id,
  name,
}: StaffInvitation): NewJournalEntry {
  return {
    action: JOURNAL_ACTION.STAFF_INVITATION_RESENT,
    subjectId: id,
    subjectName: name,
    changes: [],
  }
}

export function toCancellationEntry({
  id,
  name,
}: StaffInvitation): NewJournalEntry {
  return {
    action: JOURNAL_ACTION.STAFF_INVITATION_CANCELLED,
    subjectId: id,
    subjectName: name,
    changes: [],
  }
}

export function toRoleChangeEntry({
  user,
  previousRole,
}: RoleChange): NewJournalEntry {
  const { id: subjectId, name, email, role } = user

  return {
    action: JOURNAL_ACTION.STAFF_ROLE_CHANGED,
    subjectId,
    subjectName: name ?? email,
    changes: [{ field: JOURNAL_FIELD.ROLE, before: previousRole, after: role }],
  }
}
