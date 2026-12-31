import type { RoleChange } from '@/modules/identity/users'
import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  type NewJournalEntry,
} from '@/modules/platform/journal'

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
