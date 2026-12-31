import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import type { User } from '@/modules/identity/users'
import { JournalService, type JournalAction } from '@/modules/platform/journal'
import { BlogRepository } from '../blog.repository'
import type { ArticleRow } from '../blog.types'
import { ArticlePhotosRepository } from '../photos'
import { toArticleEntry, toChangeEntry } from './articles-journal.utils'
import type { ArticleSnapshot } from './articles-journal.types'

@Injectable()
export class ArticlesJournalService {
  constructor(
    private readonly blogRepository: BlogRepository,
    private readonly articlePhotosRepository: ArticlePhotosRepository,
    private readonly journalService: JournalService,
  ) {}

  async lockSnapshot(
    id: string,
    transaction: Transaction,
  ): Promise<ArticleSnapshot | undefined> {
    const row = await this.blogRepository.lockById(id, transaction)

    if (!row) return

    const photos = await this.articlePhotosRepository.findByArticleId(
      id,
      transaction,
    )

    return { row, photos }
  }

  record(
    action: JournalAction,
    article: ArticleRow,
    author: User | null,
    transaction: Transaction,
  ): Promise<void> {
    const entry = toArticleEntry(action, article)

    return this.journalService.add(entry, author, transaction)
  }

  async recordChanges(
    before: ArticleSnapshot,
    author: User | null,
    transaction: Transaction,
  ): Promise<void> {
    const after = await this.lockSnapshot(before.row.id, transaction)

    if (!after) return

    const entry = toChangeEntry(before, after)

    if (entry) await this.journalService.add(entry, author, transaction)
  }
}
