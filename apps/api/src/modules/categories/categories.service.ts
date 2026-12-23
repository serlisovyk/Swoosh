import { Injectable, NotFoundException } from '@nestjs/common'
import { CategoriesRepository } from './categories.repository'
import type { CategoryInput, UpdateCategoryInput } from './categories.input'
import { rethrowAsTakenField } from './categories.utils'
import { CATEGORY_NOT_FOUND_MESSAGE } from './categories.constants'
import type { Category } from './categories.types'

@Injectable()
export class CategoriesService {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  findAll(): Promise<Category[]> {
    return this.categoriesRepository.findAll()
  }

  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoriesRepository.findBySlug(slug)

    if (!category) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)

    return category
  }

  create(input: CategoryInput): Promise<Category> {
    return this.categoriesRepository.insert(input).catch(rethrowAsTakenField)
  }

  async update(id: string, changes: UpdateCategoryInput): Promise<Category> {
    const category = await this.categoriesRepository
      .update(id, changes)
      .catch(rethrowAsTakenField)

    if (!category) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)

    return category
  }

  async delete(id: string): Promise<void> {
    const isDeleted = await this.categoriesRepository.delete(id)

    if (!isDeleted) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)
  }
}
