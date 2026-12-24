import { Injectable } from '@nestjs/common'
import { and, count, desc, eq, lte, sql, type SQL } from 'drizzle-orm'
import type { PgUpdateSetSource } from 'drizzle-orm/pg-core'
import { DatabaseService, type Transaction } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { ARTICLE_PREVIEW_COLUMNS, articles } from './blog.tables'
import { ARTICLE_NOT_INSERTED_MESSAGE } from './blog.constants'
import type {
  ArticlePreviewRow,
  ArticleRow,
  ArticleTopic,
  ArticleTopicCount,
  NewArticleRow,
} from './blog.types'

@Injectable()
export class BlogRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findPage(
    window: PageWindow,
    topic?: ArticleTopic | null,
  ): Promise<Page<ArticlePreviewRow>> {
    const order = [desc(articles.createdAt), desc(articles.id)]

    return this.selectPage(window, order, this.hasTopic(topic))
  }

  findPublishedPage(
    window: PageWindow,
    topic?: ArticleTopic | null,
  ): Promise<Page<ArticlePreviewRow>> {
    const order = [desc(articles.publishedAt), desc(articles.id)]
    const filter = and(this.isPublished(), this.hasTopic(topic))

    return this.selectPage(window, order, filter)
  }

  countPublishedByTopic(): Promise<ArticleTopicCount[]> {
    return this.databaseService.db
      .select({ topic: articles.topic, count: count() })
      .from(articles)
      .where(this.isPublished())
      .groupBy(articles.topic)
  }

  async findPublishedBySlug(slug: string): Promise<ArticleRow | undefined> {
    const [article] = await this.databaseService.db
      .select()
      .from(articles)
      .where(and(eq(articles.slug, slug), this.isPublished()))

    return article
  }

  async findById(id: string): Promise<ArticleRow | undefined> {
    const [article] = await this.databaseService.db
      .select()
      .from(articles)
      .where(eq(articles.id, id))

    return article
  }

  async insert(row: NewArticleRow): Promise<ArticleRow> {
    const [article] = await this.databaseService.db
      .insert(articles)
      .values(row)
      .returning()

    if (!article) throw new Error(ARTICLE_NOT_INSERTED_MESSAGE)

    return article
  }

  async update(
    id: string,
    changes: PgUpdateSetSource<typeof articles>,
    transaction?: Transaction,
  ): Promise<ArticleRow | undefined> {
    const executor = transaction ?? this.databaseService.db

    const [article] = await executor
      .update(articles)
      .set({ ...changes, id })
      .where(eq(articles.id, id))
      .returning()

    return article
  }

  publish(
    id: string,
    publishedAt?: Date | null,
  ): Promise<ArticleRow | undefined> {
    const now = sql.param(new Date(), articles.publishedAt)
    const keptOrNow = sql`least(${articles.publishedAt}, ${now})`

    return this.update(id, { publishedAt: publishedAt ?? keptOrNow })
  }

  async lockById(id: string, transaction: Transaction): Promise<boolean> {
    const locked = await transaction
      .select({ id: articles.id })
      .from(articles)
      .where(eq(articles.id, id))
      .for('update')

    return locked.length > 0
  }

  async delete(id: string, transaction: Transaction): Promise<void> {
    await transaction.delete(articles).where(eq(articles.id, id))
  }

  private async selectPage(
    { limit, offset }: PageWindow,
    order: SQL[],
    filter?: SQL,
  ): Promise<Page<ArticlePreviewRow>> {
    const [items, total] = await Promise.all([
      this.databaseService.db
        .select(ARTICLE_PREVIEW_COLUMNS)
        .from(articles)
        .where(filter)
        .orderBy(...order)
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(articles, filter),
    ])

    return { items, total }
  }

  private hasTopic(topic?: ArticleTopic | null): SQL | undefined {
    if (!topic) return

    return eq(articles.topic, topic)
  }

  private isPublished(): SQL {
    return lte(articles.publishedAt, new Date())
  }
}
