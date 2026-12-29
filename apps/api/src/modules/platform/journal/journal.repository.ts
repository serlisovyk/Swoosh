import { Injectable } from '@nestjs/common'
import { desc, type SQL } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import type { Page, PageWindow } from '@/common/pagination'
import { journalEntries } from './journal.tables'
import type { JournalRow, NewJournalRow } from './journal.types'

@Injectable()
export class JournalRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(rows: NewJournalRow[], transaction: Transaction): Promise<void> {
    await transaction.insert(journalEntries).values(rows)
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
