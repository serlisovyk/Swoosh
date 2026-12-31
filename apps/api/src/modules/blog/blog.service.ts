import { Injectable, NotFoundException } from '@nestjs/common'
import { DatabaseService, type Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import { rethrowAsFieldErrors } from '@/common/validation'
import type { User } from '@/modules/identity/users'
import {
  JOURNAL_ACTION,
  JournalService,
  type JournalAction,
} from '@/modules/platform/journal'
import { BlogRepository } from './blog.repository'
import type {
  ArticleInput,
  ArticlesInput,
  UpdateArticleInput,
} from './blog.input'
import type { Article, ArticlePreview, ArticleTopicCount } from './blog.models'
import {
  toArticle,
  toArticleEntry,
  toArticlePreviews,
  toPublicationDate,
  toTopicCounts,
} from './blog.utils'
import {
  ARTICLE_NOT_FOUND_MESSAGE,
  FIELDS_BY_CONSTRAINT,
} from './blog.constants'
import type {
  ArticlePreviewRow,
  ArticleRow,
  ToPublicationDate,
} from './blog.types'
import { ArticlePhotosService } from './photos'

@Injectable()
export class BlogService {
  constructor(
    private readonly blogRepository: BlogRepository,
    private readonly articlePhotosService: ArticlePhotosService,
    private readonly journalService: JournalService,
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

  async create(
    { cover, photos, publish, ...fields }: ArticleInput,
    author: User | null,
  ): Promise<Article> {
    const publishedAt = publish ? toPublicationDate(null) : null

    const row = await this.databaseService.db
      .transaction(async (transaction) => {
        const inserted = await this.blogRepository.insert(
          { ...fields, publishedAt },
          transaction,
        )

        await this.articlePhotosService.save(
          inserted.id,
          { cover, photos },
          transaction,
        )

        if (publish) {
          await this.recordPublication(inserted, author, transaction)
        }

        return inserted
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    return this.loadArticle(row)
  }

  async update(
    id: string,
    { cover, photos, publish, ...changes }: UpdateArticleInput,
    author: User | null,
  ): Promise<Article> {
    const row = await this.databaseService.db
      .transaction(async (transaction) => {
        const saved = await this.blogRepository.lockById(id, transaction)

        if (!saved) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

        const publishedAt = publish
          ? toPublicationDate(saved.publishedAt)
          : saved.publishedAt

        const updated = await this.blogRepository.update(
          id,
          { ...changes, publishedAt },
          transaction,
        )

        await this.articlePhotosService.save(id, { cover, photos }, transaction)

        const isPublishedNow =
          publishedAt?.getTime() !== saved.publishedAt?.getTime()

        if (updated && isPublishedNow) {
          await this.recordPublication(updated, author, transaction)
        }

        return updated
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    return this.loadArticle(row)
  }

  publish(
    id: string,
    publishedAt: Date | null | undefined,
    author: User | null,
  ): Promise<Article> {
    return this.changePublication(
      id,
      author,
      JOURNAL_ACTION.ARTICLE_PUBLISHED,
      (saved) => publishedAt ?? toPublicationDate(saved),
    )
  }

  withdraw(id: string, author: User): Promise<Article> {
    return this.changePublication(
      id,
      author,
      JOURNAL_ACTION.ARTICLE_WITHDRAWN,
      () => null,
    )
  }

  async delete(id: string, author: User): Promise<void> {
    await this.databaseService.db.transaction(async (transaction) => {
      const saved = await this.blogRepository.lockById(id, transaction)

      if (!saved) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

      await this.articlePhotosService.save(
        id,
        { cover: null, photos: [] },
        transaction,
      )

      await this.blogRepository.delete(id, transaction)

      const entry = toArticleEntry(JOURNAL_ACTION.ARTICLE_DELETED, saved)

      await this.journalService.add(entry, author, transaction)
    })
  }

  private recordPublication(
    article: ArticleRow,
    author: User | null,
    transaction: Transaction,
  ): Promise<void> {
    const entry = toArticleEntry(JOURNAL_ACTION.ARTICLE_PUBLISHED, article)

    return this.journalService.add(entry, author, transaction)
  }

  private async changePublication(
    id: string,
    author: User | null,
    action: JournalAction,
    toDate: ToPublicationDate,
  ): Promise<Article> {
    const row = await this.databaseService.db.transaction(
      async (transaction) => {
        const saved = await this.blogRepository.lockById(id, transaction)

        if (!saved) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

        const publishedAt = toDate(saved.publishedAt)

        if (publishedAt?.getTime() === saved.publishedAt?.getTime()) {
          return saved
        }

        const updated = await this.blogRepository.update(
          id,
          { publishedAt },
          transaction,
        )

        const entry = toArticleEntry(action, saved)

        await this.journalService.add(entry, author, transaction)

        return updated
      },
    )

    return this.loadArticle(row)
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
