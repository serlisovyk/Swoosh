import { Injectable, NotFoundException } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { rethrowAsFieldErrors } from '@/common/validation'
import { BlogRepository } from './blog.repository'
import type {
  ArticleInput,
  ArticlesInput,
  UpdateArticleInput,
} from './blog.input'
import type { Article, ArticlePreview, ArticleTopicCount } from './blog.models'
import { toArticle, toArticlePreviews, toTopicCounts } from './blog.utils'
import {
  ARTICLE_NOT_FOUND_MESSAGE,
  FIELDS_BY_CONSTRAINT,
} from './blog.constants'
import type { ArticlePreviewRow, ArticleRow } from './blog.types'
import { ArticlePhotosService } from './photos'

@Injectable()
export class BlogService {
  constructor(
    private readonly blogRepository: BlogRepository,
    private readonly articlePhotosService: ArticlePhotosService,
    private readonly databaseService: DatabaseService,
  ) {}

  async findPublishedPage(input: ArticlesInput): Promise<Page<ArticlePreview>> {
    const page = await this.blogRepository.findPublishedPage(
      toPageWindow(input),
      input.topic,
    )

    return this.loadPage(page)
  }

  async findPublishedBySlug(slug: string): Promise<Article> {
    const row = await this.blogRepository.findPublishedBySlug(slug)

    return this.loadArticle(row)
  }

  async countByTopic(): Promise<ArticleTopicCount[]> {
    const rows = await this.blogRepository.countPublishedByTopic()

    return toTopicCounts(rows)
  }

  async findPage(input: ArticlesInput): Promise<Page<ArticlePreview>> {
    const page = await this.blogRepository.findPage(
      toPageWindow(input),
      input.topic,
    )

    return this.loadPage(page)
  }

  async findById(id: string): Promise<Article> {
    const row = await this.blogRepository.findById(id)

    return this.loadArticle(row)
  }

  async create(input: ArticleInput): Promise<Article> {
    const row = await this.blogRepository
      .insert(input)
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    return this.loadArticle(row)
  }

  async update(
    id: string,
    { cover, photos, ...changes }: UpdateArticleInput,
  ): Promise<Article> {
    const row = await this.databaseService.db
      .transaction(async (transaction) => {
        const updated = await this.blogRepository.update(
          id,
          changes,
          transaction,
        )

        if (!updated) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

        await this.articlePhotosService.save(id, { cover, photos }, transaction)

        return updated
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    return this.loadArticle(row)
  }

  async publish(id: string, publishedAt?: Date | null): Promise<Article> {
    const row = await this.blogRepository.publish(id, publishedAt)

    return this.loadArticle(row)
  }

  async withdraw(id: string): Promise<Article> {
    const row = await this.blogRepository.update(id, { publishedAt: null })

    return this.loadArticle(row)
  }

  async delete(id: string): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      const isFound = await this.blogRepository.lockById(id, transaction)

      if (!isFound) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

      await this.articlePhotosService.save(
        id,
        { cover: null, photos: [] },
        transaction,
      )

      await this.blogRepository.delete(id, transaction)
    })
  }

  private async loadPage({
    items,
    total,
  }: Page<ArticlePreviewRow>): Promise<Page<ArticlePreview>> {
    const articleIds = items.map(({ id }) => id)

    const covers = await this.articlePhotosService.findCovers(articleIds)

    return { items: toArticlePreviews(items, covers), total }
  }

  private async loadArticle(row: ArticleRow | undefined): Promise<Article> {
    if (!row) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

    const photos = await this.articlePhotosService.findByArticleId(row.id)

    return toArticle(row, photos)
  }
}
