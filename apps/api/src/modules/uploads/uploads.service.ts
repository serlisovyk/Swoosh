import { randomUUID } from 'node:crypto'
import {
  ConflictException,
  Injectable,
  NotFoundException,
  type HttpException,
} from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { StorageService } from '@/common/storage'
import { ValidationException } from '@/common/validation'
import { UploadsRepository } from './uploads.repository'
import type { UploadInput } from './uploads.input'
import { findWrongFields, toFileKey, toUploadKey } from './uploads.utils'
import {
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
  ) {}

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

  async markUsed(id: string, transaction: Transaction): Promise<void> {
    const isMarked = await this.uploadsRepository.markUsed(id, transaction)

    if (!isMarked) throw new NotFoundException(FILE_NOT_FOUND_MESSAGE)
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
