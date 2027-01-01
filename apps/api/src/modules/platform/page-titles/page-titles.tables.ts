import { pgEnum, pgTable, text, uuid } from 'drizzle-orm/pg-core'
import { SITE_PAGE } from '@swoosh/shared'

export const sitePage = pgEnum('site_page', SITE_PAGE)

export const pageTitles = pgTable('page_titles', {
  page: sitePage().primaryKey(),
  id: uuid().notNull().defaultRandom(),
  title: text().notNull().default(''),
  description: text().notNull().default(''),
})
