import { Injectable, NotFoundException } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { rethrowAsFieldErrors } from '@/common/validation'
import { CategoriesRepository } from './categories.repository'
import type { CategoryInput, UpdateCategoryInput } from './categories.input'
import type { Category } from './categories.models'
import { rethrowAsCategoryInUse } from './categories.utils'
import {
  CATEGORY_NOT_FOUND_MESSAGE,
  FIELDS_BY_CONSTRAINT,
} from './categories.constants'

@Injectable()
export class CategoriesService {
  constructor(private readonly categoriesRepository: CategoriesRepository) {}

  findAll(): Promise<Category[]> {
    return this.categoriesRepository.findAll()
  }

  findByIds(ids: string[], transaction?: Transaction): Promise<Category[]> {
    return this.categoriesRepository.findByIds(ids, transaction)
  }

  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoriesRepository.findBySlug(slug)

    if (!category) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)

    return category
  }

  create(input: CategoryInput): Promise<Category> {
    return this.categoriesRepository
      .insert(input)
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  async update(id: string, changes: UpdateCategoryInput): Promise<Category> {
    const category = await this.categoriesRepository
      .update(id, changes)
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    if (!category) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)

    return category
  }

  async delete(id: string): Promise<void> {
    const isDeleted = await this.categoriesRepository
      .delete(id)
      .catch(rethrowAsCategoryInUse)

    if (!isDeleted) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)
  }
}
