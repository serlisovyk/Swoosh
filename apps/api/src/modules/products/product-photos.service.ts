import { randomUUID } from 'node:crypto'
import { Injectable, Logger } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { IMAGE_WIDTHS, toImageSizes } from '@/common/images'
import { JobsService } from '@/common/jobs'
import { StorageService } from '@/common/storage'
import { UploadsService } from '@/modules/uploads'
import { ProductPhotosRepository } from './product-photos.repository'
import { PhotoSizesJobData, type PhotoInput } from './products.input'
import { toPhotoKey } from './products.utils'
import {
  PHOTO_CONTENT_TYPE,
  PHOTO_SIZES_JOB,
  PHOTO_SIZES_RETRY,
} from './products.constants'
import type { PhotoOfProduct, PhotoRow } from './products.types'

@Injectable()
export class ProductPhotosService {
  private readonly logger = new Logger(ProductPhotosService.name)

  constructor(
    private readonly productPhotosRepository: ProductPhotosRepository,
    private readonly uploadsService: UploadsService,
    private readonly storageService: StorageService,
    private readonly jobsService: JobsService,
  ) {
    jobsService.register({
      name: PHOTO_SIZES_JOB,
      data: PhotoSizesJobData,
      handle: ({ photoId }) => this.syncSizes(photoId),
      retry: PHOTO_SIZES_RETRY,
    })
  }

  async findByProductIds(productIds: string[]): Promise<PhotoOfProduct[]> {
    const rows = await this.productPhotosRepository.findByProductIds(productIds)

    return rows.map((row) => this.toPhoto(row))
  }

  async save(
    productId: string,
    photos: PhotoInput[],
    transaction: Transaction,
  ): Promise<void> {
    const fileIds = photos.map(({ fileId }) => fileId)

    const removed = await this.productPhotosRepository.removeLeftOut(
      productId,
      fileIds,
      transaction,
    )

    const removedFileIds = removed.map(({ fileId }) => fileId)

    await this.uploadsService.markUnused(removedFileIds, transaction)

    for (const { id } of removed) await this.queueSizes(id, transaction)

    if (photos.length === 0) return

    const kept = await this.productPhotosRepository.findByProductIds(
      [productId],
      transaction,
    )

    const keptIds = new Map(kept.map(({ id, fileId }) => [fileId, id]))

    const rows = photos.map(({ fileId, alt }, position) => ({
      id: keptIds.get(fileId) ?? randomUUID(),
      productId,
      fileId,
      alt,
      position,
    }))

    const added = rows.filter(({ fileId }) => !keptIds.has(fileId))

    const addedFileIds = added.map(({ fileId }) => fileId)

    await this.uploadsService.markUsed(addedFileIds, transaction)

    for (const { id } of added) await this.queueSizes(id, transaction)

    await this.productPhotosRepository.save(rows, transaction)
  }

  private queueSizes(photoId: string, transaction: Transaction): Promise<void> {
    return this.jobsService.add(PHOTO_SIZES_JOB, { photoId }, transaction)
  }

  private async syncSizes(photoId: string): Promise<void> {
    const photo = await this.productPhotosRepository.findById(photoId)

    if (!photo) return this.removeSizes(photoId)

    const content = await this.uploadsService.readContent(photo.fileId)

    const sizes = await toImageSizes(content).catch((error: unknown) => {
      this.logger.warn(`Photo ${photoId} can not be processed`, error)
    })

    if (!sizes) return this.productPhotosRepository.markFailed(photoId)

    for (const { targetWidth, bytes } of sizes) {
      const key = toPhotoKey(photoId, targetWidth)

      await this.storageService.write(key, bytes, PHOTO_CONTENT_TYPE)
    }

    const storedSizes = sizes.map(({ targetWidth, width, height }) => ({
      targetWidth,
      width,
      height,
    }))

    const isSaved = await this.productPhotosRepository.markReady(
      photoId,
      storedSizes,
    )

    if (!isSaved) await this.removeSizes(photoId)
  }

  private async removeSizes(photoId: string): Promise<void> {
    for (const targetWidth of IMAGE_WIDTHS) {
      await this.storageService.remove(toPhotoKey(photoId, targetWidth))
    }
  }

  private toPhoto({ id, sizes, ...photo }: PhotoRow): PhotoOfProduct {
    const withUrls = sizes.map(({ targetWidth, width, height }) => {
      const url = this.storageService.toPublicUrl(toPhotoKey(id, targetWidth))

      return { url, width, height }
    })

    return { ...photo, sizes: withUrls }
  }
}
