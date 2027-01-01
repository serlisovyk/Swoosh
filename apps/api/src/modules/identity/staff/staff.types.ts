import type { USER_ROLE, UserRole } from '@/modules/identity/users'
import type { staffInvitations } from './staff.tables'

export type StaffRole = Exclude<UserRole, typeof USER_ROLE.USER>

export type NewInvitationRow = typeof staffInvitations.$inferInsert

export type InvitationLink = Pick<NewInvitationRow, 'tokenHash' | 'expiresAt'>
