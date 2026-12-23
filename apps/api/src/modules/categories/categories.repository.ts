import { Injectable } from '@nestjs/common'
import { asc, eq, sql } from 'drizzle-orm'
import { DatabaseService } from '@/common/database'
import { categories } from './categories.tables'
import { CATEGORIES_LIMIT } from './categories.constants'
import type { Category } from './categories.types'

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

  async findBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await this.databaseService.db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug))

    return category
  }
}
