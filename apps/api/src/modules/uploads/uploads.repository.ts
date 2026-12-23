import { Injectable } from '@nestjs/common'
import { and, eq } from 'drizzle-orm'
import { DatabaseService, type Transaction } from '@/common/database'
import { files } from './uploads.tables'
import { FILE_NOT_INSERTED_MESSAGE, FILE_STATE } from './uploads.constants'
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

  async markUsed(id: string, transaction: Transaction): Promise<boolean> {
    const marked = await transaction
      .update(files)
      .set({ state: FILE_STATE.USED })
      .where(and(eq(files.id, id), eq(files.state, FILE_STATE.READY)))
      .returning({ id: files.id })

    return marked.length > 0
  }
}
