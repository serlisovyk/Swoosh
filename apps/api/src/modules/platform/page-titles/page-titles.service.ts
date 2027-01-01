import { Injectable } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import type { User } from '@/modules/identity/users'
import { JournalService } from '@/modules/platform/journal'
import { PageTitlesRepository } from './page-titles.repository'
import type { PageTitleInput } from './page-titles.input'
import { toPageTitleEntry } from './page-titles-journal.utils'
import type { PageTitleRow } from './page-titles.types'

@Injectable()
export class PageTitlesService {
  constructor(
    private readonly pageTitlesRepository: PageTitlesRepository,
    private readonly journalService: JournalService,
    private readonly databaseService: DatabaseService,
  ) {}

  findPageTitles(): Promise<PageTitleRow[]> {
    return this.pageTitlesRepository.findPageTitles()
  }

  updatePageTitle(
    { page, ...changes }: PageTitleInput,
    author: User | null,
  ): Promise<PageTitleRow> {
    return this.databaseService.db.transaction(async (transaction) => {
      const locked = await this.pageTitlesRepository.lockPageTitle(
        page,
        transaction,
      )
      const before = this.requirePageTitle(locked)

      const updated = await this.pageTitlesRepository.updatePageTitle(
        page,
        changes,
        transaction,
      )
      const after = this.requirePageTitle(updated)

      const entry = toPageTitleEntry(before, after)

      if (entry) await this.journalService.add(entry, author, transaction)

      return after
    })
  }

  private requirePageTitle(pageTitle: PageTitleRow | undefined): PageTitleRow {
    if (!pageTitle) throw new Error('The row of the page is missing')

    return pageTitle
  }
}
