import { randomUUID } from 'node:crypto'
import { Injectable, Logger } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { IMAGE_WIDTHS, toImageSizes } from '@/common/images'
import { JobsService } from '@/common/jobs'
import { StorageService } from '@/common/storage'
import { UploadsService } from '@/modules/uploads'
import { PhotoSizesJobData, type PhotoInput } from './photos.input'
import { toPhotoKey } from './photos.utils'
import { PHOTO_CONTENT_TYPE, PHOTO_SIZES_RETRY } from './photos.constants'
import type {
  ListedPhoto,
  PhotoRecords,
  PhotoSize,
  SavedPhoto,
  StoredPhotoSize,
} from './photos.types'

@Injectable()
export class PhotosService {
  private readonly logger = new Logger(PhotosService.name)

  constructor(
    private readonly uploadsService: UploadsService,
    private readonly storageService: StorageService,
    private readonly jobsService: JobsService,
  ) {}

  registerSizesJob(name: string, records: PhotoRecords): void {
    this.jobsService.register({
      name,
      data: PhotoSizesJobData,
      handle: ({ photoId }) => this.syncSizes(photoId, records),
      retry: PHOTO_SIZES_RETRY,
    })
  }

  async exchangeFiles(
    sizesJob: string,
    saved: SavedPhoto[],
    photos: PhotoInput[],
    transaction: Transaction,
  ): Promise<ListedPhoto[]> {
    const savedIds = new Map(saved.map(({ id, fileId }) => [fileId, id]))

    const listed = photos.map(({ fileId, alt }, position) => ({
      id: savedIds.get(fileId) ?? randomUUID(),
      fileId,
      alt,
      position,
    }))

    const listedFileIds = new Set(listed.map(({ fileId }) => fileId))

    const removed = saved.filter(({ fileId }) => !listedFileIds.has(fileId))
    const added = listed.filter(({ fileId }) => !savedIds.has(fileId))

    const removedFileIds = removed.map(({ fileId }) => fileId)
    const addedFileIds = added.map(({ fileId }) => fileId)

    await this.uploadsService.markUnused(removedFileIds, transaction)
    await this.uploadsService.markUsed(addedFileIds, transaction)

    for (const { id } of [...removed, ...added]) {
      await this.jobsService.add(sizesJob, { photoId: id }, transaction)
    }

    return listed
  }

  toSizes(photoId: string, sizes: StoredPhotoSize[]): PhotoSize[] {
    return sizes.map(({ targetWidth, width, height }) => {
      const key = toPhotoKey(photoId, targetWidth)

      return { url: this.storageService.toPublicUrl(key), width, height }
    })
  }

  private async syncSizes(
    photoId: string,
    records: PhotoRecords,
  ): Promise<void> {
    const photo = await records.findById(photoId)

    if (!photo) return this.removeSizes(photoId)

    const content = await this.uploadsService.readContent(photo.fileId)

    const sizes = await toImageSizes(content).catch((error: unknown) => {
      this.logger.warn(`Photo ${photoId} can not be processed`, error)
    })

    if (!sizes) return records.markFailed(photoId)

    for (const { targetWidth, bytes } of sizes) {
      const key = toPhotoKey(photoId, targetWidth)

      await this.storageService.write(key, bytes, PHOTO_CONTENT_TYPE)
    }

    const storedSizes = sizes.map(({ targetWidth, width, height }) => ({
      targetWidth,
      width,
      height,
    }))

    const isSaved = await records.markReady(photoId, storedSizes)

    if (!isSaved) await this.removeSizes(photoId)
  }

  private async removeSizes(photoId: string): Promise<void> {
    for (const targetWidth of IMAGE_WIDTHS) {
      await this.storageService.remove(toPhotoKey(photoId, targetWidth))
    }
  }
}
