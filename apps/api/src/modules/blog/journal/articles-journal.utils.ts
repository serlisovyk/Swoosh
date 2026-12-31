import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  type JournalAction,
  type JournalChangeRecord,
  type NewJournalEntry,
} from '@/modules/platform/journal'
import type { ArticlePhotoRow, ArticleRow } from '../blog.types'
import { ARTICLE_VALUE_COLUMNS } from './articles-journal.constants'
import type { ArticleSnapshot } from './articles-journal.types'

export function toArticleEntry(
  action: JournalAction,
  { id, title }: ArticleRow,
): NewJournalEntry {
  return { action, subjectId: id, subjectName: title, changes: [] }
}

export function toChangeEntry(
  before: ArticleSnapshot,
  after: ArticleSnapshot,
): NewJournalEntry | undefined {
  const changes = [...toValueChanges(before, after), ...toFacts(before, after)]

  if (changes.length === 0) return

  const entry = toArticleEntry(JOURNAL_ACTION.ARTICLE_CHANGED, after.row)

  return { ...entry, changes }
}

function toValueChanges(
  before: ArticleSnapshot,
  after: ArticleSnapshot,
): JournalChangeRecord[] {
  return ARTICLE_VALUE_COLUMNS.map(([field, column]) => ({
    field,
    before: before.row[column],
    after: after.row[column],
  })).filter((change) => change.before !== change.after)
}

function toFacts(
  before: ArticleSnapshot,
  after: ArticleSnapshot,
): JournalChangeRecord[] {
  const facts = [
    {
      field: JOURNAL_FIELD.SUMMARY,
      isChanged: before.row.summary !== after.row.summary,
    },
    {
      field: JOURNAL_FIELD.TEXT,
      isChanged: before.row.text !== after.row.text,
    },
    {
      field: JOURNAL_FIELD.COVER,
      isChanged: toCoverKey(before.photos) !== toCoverKey(after.photos),
    },
    {
      field: JOURNAL_FIELD.PHOTOS,
      isChanged: toPhotosKey(before.photos) !== toPhotosKey(after.photos),
    },
  ]

  return facts
    .filter(({ isChanged }) => isChanged)
    .map(({ field }) => ({ field, before: null, after: null }))
}

function toCoverKey(photos: ArticlePhotoRow[]): string {
  return toKey(photos.filter(({ isCover }) => isCover))
}

function toPhotosKey(photos: ArticlePhotoRow[]): string {
  return toKey(photos.filter(({ isCover }) => !isCover))
}

function toKey(photos: ArticlePhotoRow[]): string {
  return JSON.stringify(photos.map(({ fileId, alt }) => [fileId, alt]))
}
