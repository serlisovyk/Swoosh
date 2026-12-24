import { Injectable } from '@nestjs/common'
import { and, eq, inArray, lte, ne, or, sql } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { files } from './uploads.tables'
import {
  ABANDONED_FILES_LIMIT,
  FILE_NOT_INSERTED_MESSAGE,
  FILE_STATE,
  OWNER_UNUSED_FILES_MAX,
} from './uploads.constants'
import type { FileRow, NewFileRow } from './uploads.types'

@Injectable()
export class UploadsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(row: NewFileRow, transaction?: Transaction): Promise<FileRow> {
    const executor = transaction ?? this.databaseService.db

    const [file] = await executor.insert(files).values(row).returning()

    if (!file) throw new Error(FILE_NOT_INSERTED_MESSAGE)

    return file
  }

  insertWithinLimit(
    row: NewFileRow,
    ownerId: string,
  ): Promise<FileRow | undefined> {
    return this.databaseService.db.transaction(async (transaction) => {
      await transaction.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${ownerId}, 0))`,
      )

      const unused = await transaction.$count(
        files,
        and(eq(files.ownerId, ownerId), ne(files.state, FILE_STATE.USED)),
      )

      if (unused >= OWNER_UNUSED_FILES_MAX) return

      return this.insert({ ...row, ownerId, isPrivate: true }, transaction)
    })
  }

  async findById(id: string): Promise<FileRow | undefined> {
    const [file] = await this.databaseService.db
      .select()
      .from(files)
      .where(eq(files.id, id))

    return file
  }

  async markReady(id: string): Promise<boolean> {
    const marked = await this.databaseService.db
      .update(files)
      .set({ state: FILE_STATE.READY })
      .where(and(eq(files.id, id), eq(files.state, FILE_STATE.PENDING)))
      .returning({ id: files.id })

    return marked.length > 0
  }

  async markUsed(
    ids: string[],
    transaction: Transaction,
    ownerId?: string,
  ): Promise<number> {
    const isAllowed = ownerId
      ? and(eq(files.isPrivate, true), eq(files.ownerId, ownerId))
      : eq(files.isPrivate, false)

    const marked = await transaction
      .update(files)
      .set({ state: FILE_STATE.USED })
      .where(
        and(
          inArray(files.id, ids),
          eq(files.state, FILE_STATE.READY),
          isAllowed,
        ),
      )
      .returning({ id: files.id })

    return marked.length
  }

  async markUnused(ids: string[], transaction: Transaction): Promise<void> {
    await transaction
      .update(files)
      .set({ state: FILE_STATE.READY })
      .where(and(inArray(files.id, ids), eq(files.state, FILE_STATE.USED)))
  }

  async discard(ids: string[], transaction: Transaction): Promise<void> {
    await transaction
      .update(files)
      .set({ state: FILE_STATE.REMOVING })
      .where(and(inArray(files.id, ids), eq(files.state, FILE_STATE.USED)))
  }

  markAbandoned(createdBefore: Date): Promise<FileRow[]> {
    const isUnused = ne(files.state, FILE_STATE.USED)

    const isDue = or(
      eq(files.state, FILE_STATE.REMOVING),
      lte(files.createdAt, createdBefore),
    )

    const abandoned = this.databaseService.db
      .select({ id: files.id })
      .from(files)
      .where(and(isUnused, isDue))
      .limit(ABANDONED_FILES_LIMIT)

    return this.databaseService.db
      .update(files)
      .set({ state: FILE_STATE.REMOVING })
      .where(and(inArray(files.id, abandoned), isUnused))
      .returning()
  }

  async deleteByIds(ids: string[]): Promise<void> {
    await this.databaseService.db.delete(files).where(inArray(files.id, ids))
  }
}
