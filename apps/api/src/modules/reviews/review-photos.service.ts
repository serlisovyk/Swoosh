import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { PhotosService } from '@/modules/photos'
import { ReviewPhotosRepository } from './review-photos.repository'
import { PHOTO_SIZES_JOB } from './reviews.constants'

@Injectable()
export class ReviewPhotosService {
  constructor(
    private readonly reviewPhotosRepository: ReviewPhotosRepository,
    private readonly photosService: PhotosService,
  ) {
    photosService.registerSizesJob(
      PHOTO_SIZES_JOB,
      reviewPhotosRepository,
      true,
    )
  }

  async save(
    reviewId: string,
    authorId: string,
    fileIds: string[],
    transaction: Transaction,
  ): Promise<void> {
    const saved = await this.reviewPhotosRepository.findByReviewIds(
      [reviewId],
      transaction,
    )

    const listed = await this.photosService.exchangeFiles(
      PHOTO_SIZES_JOB,
      saved,
      fileIds.map((fileId) => ({ fileId })),
      transaction,
      authorId,
    )

    await this.reviewPhotosRepository.removeLeftOut(
      reviewId,
      fileIds,
      transaction,
    )

    if (listed.length === 0) return

    const rows = listed.map((photo) => ({ ...photo, reviewId }))

    await this.reviewPhotosRepository.save(rows, transaction)
  }
}
