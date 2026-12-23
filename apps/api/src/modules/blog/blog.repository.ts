import { Injectable } from '@nestjs/common'
import { and, desc, eq, lte, sql, type SQL } from 'drizzle-orm'
import type { PgUpdateSetSource } from 'drizzle-orm/pg-core'
import { DatabaseService } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { ARTICLE_PREVIEW_COLUMNS, articles } from './blog.tables'
import { ARTICLE_NOT_INSERTED_MESSAGE } from './blog.constants'
import type { Article, ArticlePreview, NewArticleRow } from './blog.types'

@Injectable()
export class BlogRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findPage(window: PageWindow): Promise<Page<ArticlePreview>> {
    const order = [desc(articles.createdAt), desc(articles.id)]

    return this.selectPage(window, order)
  }

  findPublishedPage(window: PageWindow): Promise<Page<ArticlePreview>> {
    const order = [desc(articles.publishedAt), desc(articles.id)]

    return this.selectPage(window, order, this.isPublished())
  }

  async findPublishedBySlug(slug: string): Promise<Article | undefined> {
    const [article] = await this.databaseService.db
      .select()
      .from(articles)
      .where(and(eq(articles.slug, slug), this.isPublished()))

    return article
  }

  async findById(id: string): Promise<Article | undefined> {
    const [article] = await this.databaseService.db
      .select()
      .from(articles)
      .where(eq(articles.id, id))

    return article
  }

  async insert(row: NewArticleRow): Promise<Article> {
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
  ): Promise<Article | undefined> {
    const [article] = await this.databaseService.db
      .update(articles)
      .set({ ...changes, id })
      .where(eq(articles.id, id))
      .returning()

    return article
  }

  publish(id: string, publishedAt?: Date | null): Promise<Article | undefined> {
    const now = sql.param(new Date(), articles.publishedAt)
    const keptOrNow = sql`least(${articles.publishedAt}, ${now})`

    return this.update(id, { publishedAt: publishedAt ?? keptOrNow })
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.databaseService.db
      .delete(articles)
      .where(eq(articles.id, id))
      .returning({ id: articles.id })

    return deleted.length > 0
  }

  private async selectPage(
    { limit, offset }: PageWindow,
    order: SQL[],
    filter?: SQL,
  ): Promise<Page<ArticlePreview>> {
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

  private isPublished(): SQL {
    return lte(articles.publishedAt, new Date())
  }
}
