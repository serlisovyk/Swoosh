import { Injectable, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { ValidationException, rethrowAsFieldErrors } from '@/common/validation'
import { CategoriesRepository } from './categories.repository'
import type { CategoryInput, UpdateCategoryInput } from './categories.input'
import type { Category } from './categories.models'
import { rethrowAsCategoryInUse, toMovedList } from './categories.utils'
import {
  CATEGORIES_LIMIT,
  CATEGORY_NOT_FOUND_MESSAGE,
  FIELDS_BY_CONSTRAINT,
} from './categories.constants'

@Injectable()
export class CategoriesService {
  constructor(
    private readonly categoriesRepository: CategoriesRepository,
    private readonly databaseService: DatabaseService,
  ) {}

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
    return this.databaseService.db
      .transaction(async (transaction) => {
        const ordered = await this.categoriesRepository.lockAll(transaction)
        const position = (ordered.at(-1)?.position ?? 0) + 1

        return this.categoriesRepository.insert(
          { name: input.name, slug: input.slug, position },
          transaction,
        )
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  async update(id: string, changes: UpdateCategoryInput): Promise<Category> {
    const category = await this.databaseService.db
      .transaction((transaction) =>
        this.categoriesRepository.update(id, changes, transaction),
      )
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))

    if (!category) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)

    return category
  }

  async move(id: string, place: number): Promise<Category[]> {
    if (place < 1) {
      throw new ValidationException({ place: FIELD_ERROR_CODE.INVALID })
    }

    return this.databaseService.db.transaction(async (transaction) => {
      const ordered = await this.categoriesRepository.lockAll(transaction)
      const from = ordered.findIndex((category) => category.id === id)

      if (from === -1) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)

      const to = Math.min(place, ordered.length) - 1

      if (to === from) return ordered.slice(0, CATEGORIES_LIMIT)

      const moved = toMovedList(ordered, from, to)

      await this.categoriesRepository.setPositions(
        moved.map((category) => category.id),
        transaction,
      )

      return moved.slice(0, CATEGORIES_LIMIT)
    })
  }

  async delete(id: string): Promise<void> {
    const category = await this.databaseService.db
      .transaction((transaction) =>
        this.categoriesRepository.delete(id, transaction),
      )
      .catch(rethrowAsCategoryInUse)

    if (!category) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)
  }
}
