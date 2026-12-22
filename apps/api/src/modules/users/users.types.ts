import type { USER_COLUMNS, users } from './users.tables'
import type { USER_ROLE } from './users.constants'

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]

export type NewUserRow = typeof users.$inferInsert

export type User = Pick<typeof users.$inferSelect, keyof typeof USER_COLUMNS>
