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
    return this.selectInOrder().limit(CATEGORIES_LIMIT)
  }

  async lockAll(transaction: Transaction): Promise<Category[]> {
    await transaction.execute(
      sql`select pg_advisory_xact_lock(hashtextextended('categories', 0))`,
    )

    await transaction
      .select({ id: categories.id })
      .from(categories)
      .orderBy(asc(categories.id))
      .for('no key update')

    return this.selectInOrder(transaction)
  }

  async lockById(
    id: string,
    transaction: Transaction,
  ): Promise<Category | undefined> {
    const [category] = await transaction
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .for('no key update')

    return category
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

  async insert(
    row: NewCategoryRow,
    transaction: Transaction,
  ): Promise<Category> {
    const rows = await transaction.insert(categories).values(row).returning()

    return requireInsertedRow(rows, 'category')
  }

  async update(
    id: string,
    changes: Partial<NewCategoryRow>,
    transaction: Transaction,
  ): Promise<Category | undefined> {
    const [category] = await transaction
      .update(categories)
      .set({ ...changes, id })
      .where(eq(categories.id, id))
      .returning()

    return category
  }

  async setPositions(ids: string[], transaction: Transaction): Promise<void> {
    await transaction
      .update(categories)
      .set({
        position: sql`array_position(${sql.param(ids)}::uuid[], ${categories.id})`,
      })
      .where(inArray(categories.id, ids))
  }

  async delete(
    id: string,
    transaction: Transaction,
  ): Promise<Category | undefined> {
    const [category] = await transaction
      .delete(categories)
      .where(eq(categories.id, id))
      .returning()

    return category
  }

  private selectInOrder(transaction?: Transaction) {
    const executor = transaction ?? this.databaseService.db

    return executor
      .select()
      .from(categories)
      .orderBy(asc(categories.position), sql`lower(${categories.name})`)
  }
}
