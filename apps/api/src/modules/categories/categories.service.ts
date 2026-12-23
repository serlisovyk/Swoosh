import { Injectable, NotFoundException } from '@nestjs/common'
import { CategoriesRepository } from './categories.repository'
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
}
