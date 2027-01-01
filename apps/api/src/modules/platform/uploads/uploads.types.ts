import type { files } from './uploads.tables'

export type FileRow = typeof files.$inferSelect

export type NewFileRow = typeof files.$inferInsert

export type FileObject = Pick<FileRow, 'key' | 'isPrivate'>
