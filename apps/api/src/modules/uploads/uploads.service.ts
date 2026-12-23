import { randomUUID } from 'node:crypto'
import {
  ConflictException,
  Injectable,
  NotFoundException,
  type HttpException,
} from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { JobsService } from '@/common/jobs'
import { StorageService } from '@/common/storage'
import { ValidationException } from '@/common/validation'
import { UploadsRepository } from './uploads.repository'
import type { UploadInput } from './uploads.input'
import { findWrongFields, toFileKey, toUploadKey } from './uploads.utils'
import {
  ABANDONED_AFTER_MS,
  ABANDONED_FILES_CRON,
  ABANDONED_FILES_JOB,
  FILES_LEFT_MESSAGE,
  FILE_CHANGED_MESSAGE,
  FILE_NOT_FOUND_MESSAGE,
  FILE_STATE,
  IMAGE_SIGNATURE_LENGTH,
} from './uploads.constants'
import type { FileRow, Upload, UploadedFile } from './uploads.types'

@Injectable()
export class UploadsService {
  constructor(
    private readonly uploadsRepository: UploadsRepository,
    private readonly storageService: StorageService,
    jobsService: JobsService,
  ) {
    jobsService.register({
      name: ABANDONED_FILES_JOB,
      cron: ABANDONED_FILES_CRON,
      handle: () => this.removeAbandoned(),
    })
  }

  async createUpload({ contentType, size }: UploadInput): Promise<Upload> {
    const key = randomUUID()

    const { id } = await this.uploadsRepository.insert({
      key,
      contentType,
      size,
    })

    const url = await this.storageService.createUploadUrl(
      toUploadKey(key),
      contentType,
      size,
    )

    return { id, url }
  }

  async finishUpload(id: string): Promise<UploadedFile> {
    const file = await this.findFile(id)

    if (file.state !== FILE_STATE.PENDING) return this.toUploadedFile(file)

    const uploadKey = toUploadKey(file.key)

    const stored = await this.storageService.readStart(
      uploadKey,
      IMAGE_SIGNATURE_LENGTH,
    )

    if (!stored) {
      const refusal = new NotFoundException(FILE_NOT_FOUND_MESSAGE)

      return this.findFinishedFile(id, refusal)
    }

    const wrongFields = findWrongFields(stored, file)

    if (wrongFields) throw new ValidationException(wrongFields)

    const isCopied = await this.storageService.copy(
      uploadKey,
      toFileKey(file.key),
      file.contentType,
      stored.etag,
    )

    if (!isCopied) {
      const refusal = new ConflictException(FILE_CHANGED_MESSAGE)

      return this.findFinishedFile(id, refusal)
    }

    const isMarked = await this.uploadsRepository.markReady(id)

    if (!isMarked) return this.toUploadedFile(await this.findFile(id))

    await this.storageService.remove(uploadKey)

    return this.toUploadedFile(file)
  }

  async markUsed(ids: string[], transaction: Transaction): Promise<void> {
    const marked = await this.uploadsRepository.markUsed(ids, transaction)

    if (marked !== ids.length) {
      throw new NotFoundException(FILE_NOT_FOUND_MESSAGE)
    }
  }

  async markUnused(ids: string[], transaction: Transaction): Promise<void> {
    await this.uploadsRepository.markUnused(ids, transaction)
  }

  async readContent(id: string): Promise<Uint8Array> {
    const { key } = await this.findFile(id)

    return this.storageService.read(toFileKey(key))
  }

  async removeAbandoned(): Promise<void> {
    const createdBefore = new Date(Date.now() - ABANDONED_AFTER_MS)

    const abandoned = await this.uploadsRepository.markAbandoned(createdBefore)

    const removedIds: string[] = []
    let failure: unknown

    for (const { id, key } of abandoned) {
      try {
        await this.storageService.remove(toUploadKey(key))
        await this.storageService.remove(toFileKey(key))

        removedIds.push(id)
      } catch (error) {
        failure = error
      }
    }

    await this.uploadsRepository.deleteByIds(removedIds)

    if (failure) throw new Error(FILES_LEFT_MESSAGE, { cause: failure })
  }

  private async findFile(id: string): Promise<FileRow> {
    const file = await this.uploadsRepository.findById(id)

    if (!file || file.state === FILE_STATE.REMOVING) {
      throw new NotFoundException(FILE_NOT_FOUND_MESSAGE)
    }

    return file
  }

  private async findFinishedFile(
    id: string,
    refusal: HttpException,
  ): Promise<UploadedFile> {
    const file = await this.findFile(id)

    if (file.state === FILE_STATE.PENDING) throw refusal

    return this.toUploadedFile(file)
  }

  private toUploadedFile({ id, key }: FileRow): UploadedFile {
    return { id, url: this.storageService.toPublicUrl(toFileKey(key)) }
  }
}
