import type { Category } from '@/modules/catalog/categories'
import {
  JOURNAL_ACTION,
  JOURNAL_FIELD,
  type JournalChangeRecord,
  type NewJournalEntry,
} from '@/modules/platform/journal'
import type { ProductInput } from '../products.input'
import type { ColorSizeRow, PhotoRow } from '../products.types'
import { JOURNAL_VALUE_COLUMNS } from './products-journal.constants'
import type { ProductSnapshot } from './products-journal.types'

export function toCreationEntry(
  id: string,
  { name, price, oldPrice }: Omit<ProductInput, 'colors'>,
): NewJournalEntry {
  const prices = [
    { field: JOURNAL_FIELD.PRICE, before: null, after: toText(price) },
    { field: JOURNAL_FIELD.OLD_PRICE, before: null, after: toText(oldPrice) },
  ]

  return {
    action: JOURNAL_ACTION.PRODUCT_CREATED,
    subjectId: id,
    subjectName: name,
    changes: prices.filter(({ after }) => after !== null),
  }
}

export function toChangeEntry(
  before: ProductSnapshot,
  after: ProductSnapshot,
  categories: Category[],
): NewJournalEntry | undefined {
  const changes = [
    ...toValueChanges(before, after),
    ...toCategoryChanges(before, after, categories),
    ...toFacts(before, after),
  ]

  if (changes.length === 0) return

  return {
    action: JOURNAL_ACTION.PRODUCT_CHANGED,
    subjectId: after.row.id,
    subjectName: after.row.name,
    changes,
  }
}

function toValueChanges(
  before: ProductSnapshot,
  after: ProductSnapshot,
): JournalChangeRecord[] {
  return JOURNAL_VALUE_COLUMNS.map(([field, column]) => ({
    field,
    before: toText(before.row[column]),
    after: toText(after.row[column]),
  })).filter((change) => change.before !== change.after)
}

function toCategoryChanges(
  { row: before }: ProductSnapshot,
  { row: after }: ProductSnapshot,
  categories: Category[],
): JournalChangeRecord[] {
  if (before.categoryId === after.categoryId) return []

  const names = new Map(categories.map(({ id, name }) => [id, name]))

  return [
    {
      field: JOURNAL_FIELD.CATEGORY,
      before: toText(names.get(before.categoryId)),
      after: toText(names.get(after.categoryId)),
    },
  ]
}

function toFacts(
  before: ProductSnapshot,
  after: ProductSnapshot,
): JournalChangeRecord[] {
  const facts = [
    {
      field: JOURNAL_FIELD.DESCRIPTION,
      isChanged: before.row.description !== after.row.description,
    },
    {
      field: JOURNAL_FIELD.COLORS,
      isChanged: toColorsKey(before.colors) !== toColorsKey(after.colors),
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

function toColorsKey(rows: ColorSizeRow[]): string {
  const sizes = rows.map(({ color, size }) => [
    color.id,
    color.name,
    color.hex,
    size.size,
  ])

  return JSON.stringify(sizes)
}

function toPhotosKey(photos: PhotoRow[]): string {
  return JSON.stringify(photos.map(({ fileId, alt }) => [fileId, alt]))
}

function toText(
  value: string | number | boolean | null | undefined,
): string | null {
  if (value === null || value === undefined) return null

  return String(value)
}
