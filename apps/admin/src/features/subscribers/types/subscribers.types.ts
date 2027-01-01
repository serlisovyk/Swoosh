import type { NewsletterSubscriptionsQuery } from '@/shared/graphql/generated'
import type { useSubscriberRemoval } from '../hooks'

export type SubscriberRow =
  NewsletterSubscriptionsQuery['newsletterSubscriptions']['items'][number]

export type ReloadSubscribers = () => Promise<void>

export interface SubscriberColumnsParts {
  onDelete: (subscriber: SubscriberRow) => void
}

export interface SubscriberActionsProps {
  subscriber: SubscriberRow
  onDelete: (subscriber: SubscriberRow) => void
}

export interface SubscriberRemovalProps {
  removal: ReturnType<typeof useSubscriberRemoval>
}
