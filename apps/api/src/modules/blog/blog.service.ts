import { Injectable, NotFoundException } from '@nestjs/common'
import { toPageWindow, type Page } from '@/common/pagination'
import { BlogRepository } from './blog.repository'
import type {
  ArticleInput,
  ArticlesInput,
  UpdateArticleInput,
} from './blog.input'
import { rethrowAsTakenSlug } from './blog.utils'
import { ARTICLE_NOT_FOUND_MESSAGE } from './blog.constants'
import type { Article, ArticlePreview } from './blog.types'

@Injectable()
export class BlogService {
  constructor(private readonly blogRepository: BlogRepository) {}

  findPage(input: ArticlesInput): Promise<Page<ArticlePreview>> {
    return this.blogRepository.findPage(toPageWindow(input))
  }

  async findById(id: string): Promise<Article> {
    const article = await this.blogRepository.findById(id)

    if (!article) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

    return article
  }

  create(input: ArticleInput): Promise<Article> {
    return this.blogRepository.insert(input).catch(rethrowAsTakenSlug)
  }

  async update(id: string, changes: UpdateArticleInput): Promise<Article> {
    const article = await this.blogRepository
      .update(id, changes)
      .catch(rethrowAsTakenSlug)

    if (!article) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)

    return article
  }

  async delete(id: string): Promise<void> {
    const isDeleted = await this.blogRepository.delete(id)

    if (!isDeleted) throw new NotFoundException(ARTICLE_NOT_FOUND_MESSAGE)
  }
}
