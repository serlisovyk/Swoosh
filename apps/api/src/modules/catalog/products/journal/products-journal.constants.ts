import { JOURNAL_FIELD } from '@/modules/platform/journal'

export const JOURNAL_VALUE_COLUMNS = [
  [JOURNAL_FIELD.NAME, 'name'],
  [JOURNAL_FIELD.SLUG, 'slug'],
  [JOURNAL_FIELD.PRICE, 'price'],
  [JOURNAL_FIELD.OLD_PRICE, 'oldPrice'],
  [JOURNAL_FIELD.MATERIAL, 'material'],
  [JOURNAL_FIELD.GENDER, 'gender'],
  [JOURNAL_FIELD.COUNTRY, 'country'],
  [JOURNAL_FIELD.RELEASE_YEAR, 'releaseYear'],
  [JOURNAL_FIELD.IS_HIT, 'isHit'],
  [JOURNAL_FIELD.IS_NEW, 'isNew'],
  [JOURNAL_FIELD.IS_WITHDRAWN, 'isWithdrawn'],
] as const
