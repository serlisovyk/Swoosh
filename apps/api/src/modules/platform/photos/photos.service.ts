import { randomUUID } from 'node:crypto'
import { Injectable, Logger } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { IMAGE_WIDTHS, toImageSizes, type ImageSize } from '@/common/images'
import { JobsService } from '@/common/jobs'
import { StorageService } from '@/common/storage'
import { UploadsService } from '@/modules/platform/uploads'
import { PhotoSizesJobData } from './photos.input'
import type { PhotoSize } from './photos.models'
import { toPhotoKey } from './photos.utils'
import { PHOTO_STATE } from './photos.enums'
import { PHOTO_CONTENT_TYPE, PHOTO_SIZES_RETRY } from './photos.constants'
import type {
  FilePhoto,
  ListedPhoto,
  PhotoRecords,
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

  registerSizesJob(
    name: string,
    records: PhotoRecords,
    isPrivate = false,
  ): void {
    this.jobsService.register({
      name,
      data: PhotoSizesJobData,
      handle: ({ photoId }) => this.syncSizes(photoId, records, isPrivate),
      retry: PHOTO_SIZES_RETRY,
    })
  }

  async exchangeFiles<T extends FilePhoto>(
    sizesJob: string,
    saved: SavedPhoto[],
    photos: T[],
    transaction: Transaction,
    ownerId?: string,
  ): Promise<(Omit<T, 'fileId'> & ListedPhoto)[]> {
    const savedIds = new Map(saved.map(({ id, fileId }) => [fileId, id]))

    const listed = photos.map(({ fileId, ...photo }, position) => ({
      ...photo,
      id: savedIds.get(fileId) ?? randomUUID(),
      fileId,
      position,
    }))

    const listedFileIds = new Set(listed.map(({ fileId }) => fileId))

    const removed = saved.filter(({ fileId }) => !listedFileIds.has(fileId))
    const added = listed.filter(({ fileId }) => !savedIds.has(fileId))

    const removedFileIds = removed.map(({ fileId }) => fileId)
    const addedFileIds = added.map(({ fileId }) => fileId)

    await this.releaseFiles(removedFileIds, transaction, ownerId)
    await this.uploadsService.markUsed(addedFileIds, transaction, ownerId)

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

  toPrivateSizes(
    photoId: string,
    sizes: StoredPhotoSize[],
  ): Promise<PhotoSize[]> {
    const signed = sizes.map(async ({ targetWidth, width, height }) => {
      const key = toPhotoKey(photoId, targetWidth)

      const url = await this.storageService.createDownloadUrl(key)

      return { url, width, height }
    })

    return Promise.all(signed)
  }

  private async releaseFiles(
    fileIds: string[],
    transaction: Transaction,
    ownerId?: string,
  ): Promise<void> {
    if (ownerId) return this.uploadsService.discard(fileIds, transaction)

    await this.uploadsService.markUnused(fileIds, transaction)
  }

  private async syncSizes(
    photoId: string,
    records: PhotoRecords,
    isPrivate: boolean,
  ): Promise<void> {
    const photo = await records.findById(photoId)

    if (!photo) return this.removeSizes(photoId, isPrivate)

    const isDone = isPrivate && photo.state !== PHOTO_STATE.PENDING

    if (isDone) return this.uploadsService.removeContent(photo.fileId)

    const content = await this.uploadsService.readContent(photo.fileId)

    const sizes = await toImageSizes(content).catch((error: unknown) => {
      this.logger.warn(`Photo ${photoId} can not be processed`, error)
    })

    if (sizes) await this.storeSizes(photoId, sizes, records, isPrivate)
    else await records.markFailed(photoId)

    if (isPrivate) await this.uploadsService.removeContent(photo.fileId)
  }

  private async storeSizes(
    photoId: string,
    sizes: ImageSize[],
    records: PhotoRecords,
    isPrivate: boolean,
  ): Promise<void> {
    for (const { targetWidth, bytes } of sizes) {
      const key = toPhotoKey(photoId, targetWidth)

      await this.storageService.write(key, bytes, PHOTO_CONTENT_TYPE, isPrivate)
    }

    const storedSizes = sizes.map(({ targetWidth, width, height }) => ({
      targetWidth,
      width,
      height,
    }))

    const isSaved = await records.markReady(photoId, storedSizes)

    if (!isSaved) await this.removeSizes(photoId, isPrivate)
  }

  private async removeSizes(
    photoId: string,
    isPrivate: boolean,
  ): Promise<void> {
    for (const targetWidth of IMAGE_WIDTHS) {
      const key = toPhotoKey(photoId, targetWidth)

      await this.storageService.remove(key, isPrivate)
    }
  }
}
