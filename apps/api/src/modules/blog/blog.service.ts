import { Injectable, NotFoundException } from '@nestjs/common'
import { toPageWindow, type Page } from '@/common/pagination'
import { rethrowAsFieldErrors } from '@/common/validation'
import { BlogRepository } from './blog.repository'
import type { ArticleInput, ArticlesInput } from './blog.input'
import {
  ARTICLE_NOT_FOUND_MESSAGE,
  FIELDS_BY_CONSTRAINT,
} from './blog.constants'
import type { Article, ArticlePreview, NewArticleRow } from './blog.types'

@Injectable()
export class BlogService {
  constructor(private readonly blogRepository: BlogRepository) {}

  findPublishedPage(input: ArticlesInput): Promise<Page<ArticlePreview>> {
    return this.blogRepository.findPublishedPage(toPageWindow(input))
  }

  async findPublishedBySlug(slug: string): Promise<Article> {
    const article = await this.blogRepository.findPublishedBySlug(slug)

    if (!article) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

    return article
  }

  findPage(input: ArticlesInput): Promise<Page<ArticlePreview>> {
    return this.blogRepository.findPage(toPageWindow(input))
  }

  async findById(id: string): Promise<Article> {
    const article = await this.blogRepository.findById(id)

    if (!article) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

    return article
  }

  create(input: ArticleInput): Promise<Article> {
    return this.blogRepository
      .insert(input)
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  async update(id: string, changes: Partial<NewArticleRow>): Promise<Article> {
    const article = await this.blogRepository
      .update(id, changes)
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    if (!article) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

    return article
  }

  async publish(id: string, publishedAt?: Date | null): Promise<Article> {
    const article = await this.blogRepository.publish(id, publishedAt)

    if (!article) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

    return article
  }

  withdraw(id: string): Promise<Article> {
    return this.update(id, { publishedAt: null })
  }

  async delete(id: string): Promise<void> {
    const isDeleted = await this.blogRepository.delete(id)

    if (!isDeleted) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)
  }
}
