import { randomUUID } from 'node:crypto'
import {
  ConflictException,
  Injectable,
  NotFoundException,
  type HttpException,
} from '@nestjs/common'
import { DatabaseService, type Transaction } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { StorageService } from '@/common/storage'
import { ValidationException } from '@/common/validation'
import { UploadsRepository } from './uploads.repository'
import type { UploadInput } from './uploads.input'
import type { Upload, UploadedFile } from './uploads.models'
import { findWrongFields, toFileKey, toUploadKey } from './uploads.utils'
import {
  ABANDONED_AFTER_MS,
  ABANDONED_FILES_CRON,
  ABANDONED_FILES_JOB,
  FILE_NOT_FOUND_MESSAGE,
  FILE_STATE,
  IMAGE_SIGNATURE_LENGTH,
  OWNER_UNUSED_FILES_MAX,
} from './uploads.constants'
import type { FileRow, NewFileRow } from './uploads.types'

@Injectable()
export class UploadsService {
  constructor(
    private readonly uploadsRepository: UploadsRepository,
    private readonly storageService: StorageService,
    private readonly databaseService: DatabaseService,
    jobsService: JobsService,
  ) {
    jobsService.register({
      name: ABANDONED_FILES_JOB,
      cron: ABANDONED_FILES_CRON,
      handle: () => this.removeAbandoned(),
    })
  }

  async createUpload(
    { contentType, size }: UploadInput,
    ownerId?: string,
  ): Promise<Upload> {
    const key = randomUUID()

    const { id, isPrivate } = await this.insertFile(
      { key, contentType, size },
      ownerId,
    )

    const url = await this.storageService.createUploadUrl(
      toUploadKey(key),
      contentType,
      size,
      isPrivate,
    )

    return { id, url }
  }

  async finishUpload(id: string): Promise<UploadedFile> {
    const file = await this.findFile(id)

    if (file.isPrivate) throw new NotFoundException(FILE_NOT_FOUND_MESSAGE)

    await this.checkFile(file)

    return this.toUploadedFile(file)
  }

  async finishPrivateUpload(id: string, ownerId: string): Promise<void> {
    const file = await this.findFile(id)

    const isOwn = file.isPrivate && file.ownerId === ownerId

    if (!isOwn) throw new NotFoundException(FILE_NOT_FOUND_MESSAGE)

    await this.checkFile(file)
  }

  private async checkFile(file: FileRow): Promise<void> {
    const { id, isPrivate } = file

    if (file.state !== FILE_STATE.PENDING) return

    const uploadKey = toUploadKey(file.key)

    const stored = await this.storageService.readStart(
      uploadKey,
      IMAGE_SIGNATURE_LENGTH,
      isPrivate,
    )

    if (!stored) {
      const refusal = new NotFoundException(FILE_NOT_FOUND_MESSAGE)

      return this.requireFinished(id, refusal)
    }

    const wrongFields = findWrongFields(stored, file)

    if (wrongFields) throw new ValidationException(wrongFields)

    const isCopied = await this.storageService.copy(
      uploadKey,
      toFileKey(file.key),
      file.contentType,
      stored.etag,
      isPrivate,
    )

    if (!isCopied) {
      const refusal = new ConflictException(
        'The file changed while it was checked',
      )

      return this.requireFinished(id, refusal)
    }

    const isMarked = await this.uploadsRepository.markReady(id)

    if (!isMarked) {
      await this.findFile(id)

      return
    }

    await this.storageService.remove(uploadKey, isPrivate)
  }

  async markUsed(
    ids: string[],
    transaction: Transaction,
    ownerId?: string,
  ): Promise<void> {
    const marked = await this.uploadsRepository.markUsed(
      ids,
      transaction,
      ownerId,
    )

    if (marked !== ids.length) {
      throw new NotFoundException(FILE_NOT_FOUND_MESSAGE)
    }
  }

  async markUnused(ids: string[], transaction: Transaction): Promise<void> {
    await this.uploadsRepository.markUnused(ids, transaction)
  }

  async discard(ids: string[], transaction: Transaction): Promise<void> {
    await this.uploadsRepository.discard(ids, transaction)
  }

  async readContent(id: string): Promise<Uint8Array> {
    const { key, isPrivate } = await this.findFile(id)

    return this.storageService.read(toFileKey(key), isPrivate)
  }

  async removeContent(id: string): Promise<void> {
    const file = await this.uploadsRepository.findById(id)

    if (!file) return

    await this.removeObjects(file)
  }

  async removeAbandoned(): Promise<void> {
    const createdBefore = new Date(Date.now() - ABANDONED_AFTER_MS)

    const abandoned = await this.uploadsRepository.markAbandoned(createdBefore)

    const removedIds: string[] = []
    let failure: unknown

    for (const { id, key, isPrivate } of abandoned) {
      try {
        await this.removeObjects({ key, isPrivate })

        removedIds.push(id)
      } catch (error) {
        failure = error
      }
    }

    await this.uploadsRepository.deleteByIds(removedIds)

    if (failure) {
      throw new Error('Some abandoned files were not removed', {
        cause: failure,
      })
    }
  }

  private async removeObjects({
    key,
    isPrivate,
  }: Pick<FileRow, 'key' | 'isPrivate'>): Promise<void> {
    await this.storageService.remove(toUploadKey(key), isPrivate)
    await this.storageService.remove(toFileKey(key), isPrivate)
  }

  private async insertFile(
    row: NewFileRow,
    ownerId?: string,
  ): Promise<FileRow> {
    if (!ownerId) return this.uploadsRepository.insert(row)

    return this.databaseService.db.transaction(async (transaction) => {
      await this.uploadsRepository.lockOwner(ownerId, transaction)

      const unusedCount = await this.uploadsRepository.countUnused(
        ownerId,
        transaction,
      )

      if (unusedCount >= OWNER_UNUSED_FILES_MAX) {
        throw new ConflictException('Too many unused files')
      }

      const privateRow = { ...row, ownerId, isPrivate: true }

      return this.uploadsRepository.insert(privateRow, transaction)
    })
  }

  private async findFile(id: string): Promise<FileRow> {
    const file = await this.uploadsRepository.findById(id)

    if (!file || file.state === FILE_STATE.REMOVING) {
      throw new NotFoundException(FILE_NOT_FOUND_MESSAGE)
    }

    return file
  }

  private async requireFinished(
    id: string,
    refusal: HttpException,
  ): Promise<void> {
    const file = await this.findFile(id)

    if (file.state === FILE_STATE.PENDING) throw refusal
  }

  private toUploadedFile({ id, key }: FileRow): UploadedFile {
    return { id, url: this.storageService.toPublicUrl(toFileKey(key)) }
  }
}
