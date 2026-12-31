import { JOURNAL_FIELD } from '@/modules/platform/journal'

export const ARTICLE_VALUE_COLUMNS = [
  [JOURNAL_FIELD.TITLE, 'title'],
  [JOURNAL_FIELD.SLUG, 'slug'],
  [JOURNAL_FIELD.TOPIC, 'topic'],
] as const
