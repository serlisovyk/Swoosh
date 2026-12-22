import { pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'
import { USER_ROLE } from './users.constants'

export const userRole = pgEnum('user_role', USER_ROLE)

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text(),
  phone: text(),
  role: userRole().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const USER_COLUMNS = {
  id: users.id,
  email: users.email,
  name: users.name,
  phone: users.phone,
  role: users.role,
  createdAt: users.createdAt,
}
