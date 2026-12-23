import { Injectable } from '@nestjs/common'
import { desc, eq } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { ARTICLE_PREVIEW_COLUMNS, articles } from './blog.tables'
import { ARTICLE_NOT_INSERTED_MESSAGE } from './blog.constants'
import type { Article, ArticlePreview, NewArticleRow } from './blog.types'

@Injectable()
export class BlogRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async findPage({ limit, offset }: PageWindow): Promise<Page<ArticlePreview>> {
    const [items, total] = await Promise.all([
      this.databaseService.db
        .select(ARTICLE_PREVIEW_COLUMNS)
        .from(articles)
        .orderBy(desc(articles.createdAt), desc(articles.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(articles),
    ])

    return { items, total }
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
    changes: Partial<NewArticleRow>,
  ): Promise<Article | undefined> {
    const [article] = await this.databaseService.db
      .update(articles)
      .set({ ...changes, id })
      .where(eq(articles.id, id))
      .returning()

    return article
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.databaseService.db
      .delete(articles)
      .where(eq(articles.id, id))
      .returning({ id: articles.id })

    return deleted.length > 0
  }
}
