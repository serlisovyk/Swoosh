import { Injectable } from '@nestjs/common'
import { asc, eq } from 'drizzle-orm'
import type { SitePage } from '@swoosh/shared'
import { DatabaseService, type Transaction } from '@/common/database'
import { pageTitles } from './page-titles.tables'
import type { PageTitleChanges, PageTitleRow } from './page-titles.types'

@Injectable()
export class PageTitlesRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  findPageTitles(): Promise<PageTitleRow[]> {
    return this.databaseService.db
      .select()
      .from(pageTitles)
      .orderBy(asc(pageTitles.page))
  }

  async lockPageTitle(
    page: SitePage,
    transaction: Transaction,
  ): Promise<PageTitleRow | undefined> {
    const [pageTitle] = await transaction
      .select()
      .from(pageTitles)
      .where(eq(pageTitles.page, page))
      .for('no key update')

    return pageTitle
  }

  async updatePageTitle(
    page: SitePage,
    changes: PageTitleChanges,
    transaction: Transaction,
  ): Promise<PageTitleRow | undefined> {
    const [pageTitle] = await transaction
      .update(pageTitles)
      .set(changes)
      .where(eq(pageTitles.page, page))
      .returning()

    return pageTitle
  }
}
