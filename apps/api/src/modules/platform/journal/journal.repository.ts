import { Injectable } from '@nestjs/common'
import { and, desc, inArray, isNotNull, type SQL } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { MAX_PAGE_SIZE, type Page, type PageWindow } from '@/common/pagination'
import { journalEntries } from './journal.tables'
import type { JournalSection } from './journal.enums'
import type {
  JournalAuthorColumns,
  JournalRow,
  NewJournalRow,
} from './journal.types'

@Injectable()
export class JournalRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(rows: NewJournalRow[], transaction: Transaction): Promise<void> {
    await transaction.insert(journalEntries).values(rows)
  }

  findAuthors(sections: JournalSection[]): Promise<JournalAuthorColumns[]> {
    const { authorId, authorName, authorRole, section, id } = journalEntries

    return this.databaseService.db
      .selectDistinctOn([authorId], { authorId, authorName, authorRole })
      .from(journalEntries)
      .where(and(inArray(section, sections), isNotNull(authorId)))
      .orderBy(authorId, desc(id))
      .limit(MAX_PAGE_SIZE)
  }

  async findPage(
    filter: SQL | undefined,
    { limit, offset }: PageWindow,
  ): Promise<Page<JournalRow>> {
    const [items, total] = await Promise.all([
      this.databaseService.db
        .select()
        .from(journalEntries)
        .where(filter)
        .orderBy(desc(journalEntries.id))
        .limit(limit)
        .offset(offset),
      this.databaseService.db.$count(journalEntries, filter),
    ])

    return { items, total }
  }
}
