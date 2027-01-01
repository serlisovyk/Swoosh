import type { pageTitles } from './page-titles.tables'

export type PageTitleRow = typeof pageTitles.$inferSelect

export type PageTitleChanges = Pick<PageTitleRow, 'title' | 'description'>
