import type { NewsletterSubscriptionsQuery } from '@/shared/graphql/generated'

export type SubscriberRow =
  NewsletterSubscriptionsQuery['newsletterSubscriptions']['items'][number]
