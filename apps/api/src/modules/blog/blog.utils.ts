import { eq, lte, type SQL } from 'drizzle-orm'
import { articles } from './blog.tables'
import type { Article, ArticlePreview, ArticleTopicCount } from './blog.models'
import { ARTICLE_TOPIC, type ArticleTopic } from './blog.enums'
import type {
  ArticlePreviewRow,
  ArticleRow,
  PhotoOfArticle,
} from './blog.types'

export function hasTopic(topic?: ArticleTopic | null): SQL | undefined {
  if (!topic) return

  return eq(articles.topic, topic)
}

export function isPublished(): SQL {
  return lte(articles.publishedAt, new Date())
}

export function toTopicCounts(rows: ArticleTopicCount[]): ArticleTopicCount[] {
  const countsByTopic = new Map(rows.map(({ topic, count }) => [topic, count]))

  return Object.values(ARTICLE_TOPIC).map((topic) => ({
    topic,
    count: countsByTopic.get(topic) ?? 0,
  }))
}

export function toArticlePreviews(
  rows: ArticlePreviewRow[],
  covers: PhotoOfArticle[],
): ArticlePreview[] {
  const coversByArticle = new Map(
    covers.map((cover) => [cover.articleId, cover]),
  )

  return rows.map((row) => ({
    ...row,
    cover: coversByArticle.get(row.id) ?? null,
  }))
}

export function toArticle(row: ArticleRow, photos: PhotoOfArticle[]): Article {
  const cover = photos.find(({ isCover }) => isCover) ?? null
  const photosOfText = photos.filter(({ isCover }) => !isCover)

  return { ...row, cover, photos: photosOfText }
}

export function toPublicationDate(saved: Date | null): Date {
  const now = new Date()

  if (saved && saved <= now) return saved

  return now
}
