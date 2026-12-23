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
  emailConfirmedAt: timestamp('email_confirmed_at', { withTimezone: true }),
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
  emailConfirmedAt: users.emailConfirmedAt,
  createdAt: users.createdAt,
}

export const addresses = pgTable('addresses', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  company: text(),
  region: text(),
  city: text(),
  street: text(),
  house: text(),
  postalCode: text('postal_code'),
})

export const ADDRESS_COLUMNS = {
  company: addresses.company,
  region: addresses.region,
  city: addresses.city,
  street: addresses.street,
  house: addresses.house,
  postalCode: addresses.postalCode,
}
