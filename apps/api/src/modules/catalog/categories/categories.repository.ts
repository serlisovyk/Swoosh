import { Injectable } from '@nestjs/common'
import { asc, eq, inArray, sql } from 'drizzle-orm'
import {
  DatabaseService,
  type Transaction,
  requireInsertedRow,
} from '@/common/database'
import { categories } from './categories.tables'
import type { Category } from './categories.models'
import { CATEGORIES_LIMIT } from './categories.constants'
import type { NewCategoryRow } from './categories.types'

@Injectable()
export class CategoriesRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findAll(): Promise<Category[]> {
    return this.databaseService.db
      .select()
      .from(categories)
      .orderBy(asc(categories.position), sql`lower(${categories.name})`)
      .limit(CATEGORIES_LIMIT)
  }

  findByIds(ids: string[], transaction?: Transaction): Promise<Category[]> {
    const executor = transaction ?? this.databaseService.db

    return executor.select().from(categories).where(inArray(categories.id, ids))
  }

  async findBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await this.databaseService.db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))

    return category
  }

  async insert(row: NewCategoryRow): Promise<Category> {
    const rows = await this.databaseService.db
      .insert(categories)
      .values(row)
      .returning()

    return requireInsertedRow(rows, 'category')
  }

  async update(
    id: string,
    changes: Partial<NewCategoryRow>,
  ): Promise<Category | undefined> {
    const [category] = await this.databaseService.db
      .update(categories)
      .set({ ...changes, id })
      .where(eq(categories.id, id))
      .returning()

    return category
  }

  async delete(id: string): Promise<boolean> {
    const deleted = await this.databaseService.db
      .delete(categories)
      .where(eq(categories.id, id))
      .returning({ id: categories.id })

    return deleted.length > 0
  }
}
