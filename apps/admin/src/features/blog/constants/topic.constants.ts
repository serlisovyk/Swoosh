import { ARTICLE_TOPIC_LABELS } from '@swoosh/shared'
import { ArticleTopic } from '@/shared/graphql/generated'

export const TOPIC_CHOICES = Object.values(ArticleTopic).map((topic) => ({
  value: topic,
  label: ARTICLE_TOPIC_LABELS[topic],
}))
