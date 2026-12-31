import type { USER_ROLE } from '@/modules/identity/users'
import type { staffInvitations } from './staff.tables'

export type StaffRole = Exclude<
  (typeof USER_ROLE)[keyof typeof USER_ROLE],
  typeof USER_ROLE.USER
>

export type NewInvitationRow = typeof staffInvitations.$inferInsert

export type InvitationLink = Pick<NewInvitationRow, 'tokenHash' | 'expiresAt'>
