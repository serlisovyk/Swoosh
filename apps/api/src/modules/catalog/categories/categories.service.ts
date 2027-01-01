import { Injectable, NotFoundException } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { ValidationException, rethrowAsFieldErrors } from '@/common/validation'
import type { User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import { CategoriesRepository } from './categories.repository'
import type { CategoryInput, UpdateCategoryInput } from './categories.input'
import type { Category } from './categories.models'
import {
  rethrowAsCategoryInUse,
  toChangeEntry,
  toCreationEntry,
  toDeletionEntry,
  toMoveEntry,
  toMovedList,
} from './categories.utils'
import {
  CATEGORIES_LIMIT,
  CATEGORY_NOT_FOUND_MESSAGE,
  FIELDS_BY_CONSTRAINT,
} from './categories.constants'

@Injectable()
export class CategoriesService {
  constructor(
    private readonly categoriesRepository: CategoriesRepository,
    private readonly journalService: JournalService,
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

  create(input: CategoryInput, author: User | null): Promise<Category> {
    return this.databaseService.db
      .transaction(async (transaction) => {
        const ordered = await this.categoriesRepository.lockAll(transaction)

        const position = (ordered.at(-1)?.position ?? 0) + 1

        const category = await this.categoriesRepository.insert(
          { name: input.name, slug: input.slug, position },
          transaction,
        )

        const entry = toCreationEntry(category)

        await this.journalService.add(entry, author, transaction)

        return category
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  async update(
    id: string,
    changes: UpdateCategoryInput,
    author: User,
  ): Promise<Category> {
    return this.databaseService.db
      .transaction(async (transaction) => {
        const before = await this.categoriesRepository.lockById(id, transaction)

        const after = await this.categoriesRepository.update(
          id,
          changes,
          transaction,
        )

        if (!before || !after) {
          throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)
        }

        const entry = toChangeEntry(before, after)

        if (entry) await this.journalService.add(entry, author, transaction)

        return after
      })
      .catch(rethrowAsFieldErrors(FIELDS_BY_CONSTRAINT))
  }

  async move(id: string, place: number, author: User): Promise<Category[]> {
    const isPlace = place >= 1 && place <= CATEGORIES_LIMIT

    if (!isPlace) {
      throw new ValidationException({ place: FIELD_ERROR_CODE.INVALID })
    }

    return this.databaseService.db.transaction(async (transaction) => {
      const ordered = await this.categoriesRepository.lockAll(transaction)

      const from = ordered.findIndex(
        (category) => category.id === id.toLowerCase(),
      )
      const target = ordered[from]

      if (!target) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)

      const to = Math.min(place, ordered.length) - 1

      if (to === from) return ordered.slice(0, CATEGORIES_LIMIT)

      const moved = toMovedList(ordered, from, to)

      await this.categoriesRepository.setPositions(
        moved.map((category) => category.id),
        transaction,
      )

      const entry = toMoveEntry(target, from + 1, to + 1)

      await this.journalService.add(entry, author, transaction)

      return moved.slice(0, CATEGORIES_LIMIT)
    })
  }

  async delete(id: string, author: User): Promise<void> {
    await this.databaseService.db
      .transaction(async (transaction) => {
        const deleted = await this.categoriesRepository.delete(id, transaction)

        if (!deleted) throw new NotFoundException(CATEGORY_NOT_FOUND_MESSAGE)

        const entry = toDeletionEntry(deleted)

        await this.journalService.add(entry, author, transaction)
      })
      .catch(rethrowAsCategoryInUse)
  }
}
