import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { PhotosService, type PhotoInput } from '@/modules/platform/photos'
import { PHOTO_SIZES_JOB } from '../products.constants'
import type { PhotoOfProduct, PhotoRow } from '../products.types'
import { ProductPhotosRepository } from './product-photos.repository'

@Injectable()
export class ProductPhotosService {
  constructor(
    private readonly productPhotosRepository: ProductPhotosRepository,
    private readonly photosService: PhotosService,
  ) {
    photosService.registerSizesJob(PHOTO_SIZES_JOB, productPhotosRepository)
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
    const saved = await this.productPhotosRepository.findByProductIds(
      [productId],
      transaction,
    )

    const listed = await this.photosService.exchangeFiles(
      PHOTO_SIZES_JOB,
      saved,
      photos,
      transaction,
    )

    const fileIds = listed.map(({ fileId }) => fileId)

    await this.productPhotosRepository.removeLeftOut(
      productId,
      fileIds,
      transaction,
    )

    if (listed.length === 0) return

    const rows = listed.map((photo) => ({ ...photo, productId }))

    await this.productPhotosRepository.save(rows, transaction)
  }

  private toPhoto({ id, sizes, ...photo }: PhotoRow): PhotoOfProduct {
    return { ...photo, sizes: this.photosService.toSizes(id, sizes) }
  }
}
