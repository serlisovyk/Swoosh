import type { CsvSeparator } from '@/shared/types'
import { toCsv, toCsvTime } from '@/shared/utils'
import type { NewsletterSubscription } from './newsletter.models'
import { SUBSCRIPTIONS_CSV_HEADINGS } from './newsletter.constants'

export function toSubscriptionsCsv(
  subscriptions: NewsletterSubscription[],
  separator: CsvSeparator,
): string {
  const rows = subscriptions.map(({ email, createdAt }) => [
    email,
    toCsvTime(createdAt),
  ])

  return toCsv(SUBSCRIPTIONS_CSV_HEADINGS, rows, separator)
}
