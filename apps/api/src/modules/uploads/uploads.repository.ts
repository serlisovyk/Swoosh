import { Injectable } from '@nestjs/common'
import { and, eq, inArray, lte, ne } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { files } from './uploads.tables'
import {
  ABANDONED_FILES_LIMIT,
  FILE_NOT_INSERTED_MESSAGE,
  FILE_STATE,
} from './uploads.constants'
import type { FileRow, NewFileRow } from './uploads.types'

@Injectable()
export class UploadsRepository {
  constructor(private readonly databaseService: DatabaseService) {}

  async insert(row: NewFileRow): Promise<FileRow> {
    const [file] = await this.databaseService.db
      .insert(files)
      .values(row)
      .returning()

    if (!file) throw new Error(FILE_NOT_INSERTED_MESSAGE)

    return file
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

  async markUsed(ids: string[], transaction: Transaction): Promise<number> {
    const marked = await transaction
      .update(files)
      .set({ state: FILE_STATE.USED })
      .where(and(inArray(files.id, ids), eq(files.state, FILE_STATE.READY)))
      .returning({ id: files.id })

    return marked.length
  }

  async markUnused(ids: string[], transaction: Transaction): Promise<void> {
    await transaction
      .update(files)
      .set({ state: FILE_STATE.READY })
      .where(and(inArray(files.id, ids), eq(files.state, FILE_STATE.USED)))
  }

  markAbandoned(createdBefore: Date): Promise<FileRow[]> {
    const isUnused = ne(files.state, FILE_STATE.USED)

    const abandoned = this.databaseService.db
      .select({ id: files.id })
      .from(files)
      .where(and(isUnused, lte(files.createdAt, createdBefore)))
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
