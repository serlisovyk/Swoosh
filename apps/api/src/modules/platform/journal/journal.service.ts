import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { toPageWindow, type Page } from '@/common/pagination'
import type { User } from '@/modules/identity/users'
import { JournalRepository } from './journal.repository'
import type { JournalInput } from './journal.input'
import type { JournalAuthor, JournalEntry } from './journal.models'
import {
  toJournalAuthor,
  toJournalEntry,
  toJournalFilter,
  toJournalRow,
} from './journal.utils'
import { JOURNAL_SECTIONS_BY_ROLE } from './journal.constants'
import type { NewJournalEntry } from './journal.types'

@Injectable()
export class JournalService {
  constructor(private readonly journalRepository: JournalRepository) {}

  add(
    entry: NewJournalEntry,
    author: User | null,
    transaction: Transaction,
  ): Promise<void> {
    return this.addMany([entry], author, transaction)
  }

  addMany(
    entries: NewJournalEntry[],
    author: User | null,
    transaction: Transaction,
  ): Promise<void> {
    const rows = entries.map((entry) => toJournalRow(entry, author))

    return this.journalRepository.insert(rows, transaction)
  }

  async findAuthors({ role }: User): Promise<JournalAuthor[]> {
    const rows = await this.journalRepository.findAuthors(
      JOURNAL_SECTIONS_BY_ROLE[role],
    )

    const authors = rows.flatMap((row) => toJournalAuthor(row) ?? [])

    return authors.toSorted((first, second) =>
      first.name.localeCompare(second.name),
    )
  }

  async findPage(
    input: JournalInput,
    { role }: User,
  ): Promise<Page<JournalEntry>> {
    const filter = toJournalFilter(input, JOURNAL_SECTIONS_BY_ROLE[role])

    const { items, total } = await this.journalRepository.findPage(
      filter,
      toPageWindow(input),
    )

    return { items: items.map(toJournalEntry), total }
  }
}
