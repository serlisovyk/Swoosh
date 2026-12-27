import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { PhotosService } from '@/modules/platform/photos'
import { PHOTO_SIZES_JOB } from '../reviews.constants'
import type { PhotoOfReview, PublicPhotoOfReview } from '../reviews.types'
import { ReviewPhotosRepository } from './review-photos.repository'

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

  async findPublished(reviewIds: string[]): Promise<PublicPhotoOfReview[]> {
    const rows = await this.reviewPhotosRepository.findPublished(reviewIds)

    return Promise.all(
      rows.map(async ({ id, reviewId, sizes }) => ({
        reviewId,
        sizes: await this.photosService.toPrivateSizes(id, sizes),
      })),
    )
  }

  async findByReviewIds(reviewIds: string[]): Promise<PhotoOfReview[]> {
    const rows = await this.reviewPhotosRepository.findByReviewIds(reviewIds)

    return Promise.all(
      rows.map(async ({ id, reviewId, fileId, state, sizes }) => ({
        reviewId,
        fileId,
        state,
        sizes: await this.photosService.toPrivateSizes(id, sizes),
      })),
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

  async discard(
    reviewIds: string[],
    authorId: string,
    transaction: Transaction,
  ): Promise<void> {
    const saved = await this.reviewPhotosRepository.findByReviewIds(
      reviewIds,
      transaction,
    )

    await this.photosService.exchangeFiles(
      PHOTO_SIZES_JOB,
      saved,
      [],
      transaction,
      authorId,
    )

    await this.reviewPhotosRepository.deleteByReviewIds(reviewIds, transaction)
  }
}
