import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const contactRequests = pgTable('contact_requests', {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  email: text().notNull(),
  message: text().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})
