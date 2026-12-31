import { ArticleTopic, type ArticleInput } from '@/shared/graphql/generated'
import type { ArticleDetails, ArticleFormValues } from '../../types'
import { findTextPhotos } from '../text-photos'

export function toFormValues(article?: ArticleDetails): ArticleFormValues {
  return {
    title: article?.title ?? '',
    slug: article?.slug ?? '',
    topic: article?.topic ?? '',
    summary: article?.summary ?? '',
    text: article?.text ?? '',
  }
}

function toTopic(value: string): ArticleTopic {
  const topics = Object.values(ArticleTopic)

  return topics.find((topic) => topic === value) ?? ArticleTopic.ARTICLES
}

export function toArticleInput(values: ArticleFormValues): ArticleInput {
  const { title, slug, topic, summary, text } = values

  return {
    title: title.trim(),
    slug: slug.trim(),
    topic: toTopic(topic),
    summary: summary.trim(),
    text,
    photos: findTextPhotos(text),
  }
}

export function toArticleChanges(
  values: ArticleFormValues,
  article: ArticleDetails,
): Partial<ArticleInput> {
  const { photos, ...typed } = toArticleInput(values)
  const read: Record<string, unknown> = {
    ...toArticleInput(toFormValues(article)),
  }

  const changed = Object.entries(typed).filter(
    ([name, value]) => value !== read[name],
  )

  const changes = Object.fromEntries(changed)

  if ('text' in changes) return { ...changes, photos }

  return changes
}
