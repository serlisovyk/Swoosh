import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { userRole } from '@/modules/identity/users/users.tables'
import type { StaffRole } from './staff.types'

export const staffInvitations = pgTable('staff_invitations', {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  email: text().notNull().unique(),
  role: userRole().$type<StaffRole>().notNull(),
  tokenHash: text('token_hash').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
})

export const INVITATION_COLUMNS = {
  id: staffInvitations.id,
  name: staffInvitations.name,
  email: staffInvitations.email,
  role: staffInvitations.role,
  createdAt: staffInvitations.createdAt,
  expiresAt: staffInvitations.expiresAt,
}
