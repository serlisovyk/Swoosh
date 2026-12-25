import type { categories } from './categories.tables'

export type NewCategoryRow = typeof categories.$inferInsert
