import { Injectable } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import type { Transaction } from '@/common/database'
import { ValidationException } from '@/common/validation'
import { PhotosService } from '@/modules/platform/photos'
import type { ArticlePhotosInput } from '../blog.input'
import { ARTICLE_PHOTO_SIZES_JOB } from '../blog.constants'
import type { ArticlePhotoRow, PhotoOfArticle } from '../blog.types'
import { ArticlePhotosRepository } from './article-photos.repository'

@Injectable()
export class ArticlePhotosService {
  constructor(
    private readonly articlePhotosRepository: ArticlePhotosRepository,
    private readonly photosService: PhotosService,
  ) {
    photosService.registerSizesJob(
      ARTICLE_PHOTO_SIZES_JOB,
      articlePhotosRepository,
    )
  }

  async findByArticleId(articleId: string): Promise<PhotoOfArticle[]> {
    const rows = await this.articlePhotosRepository.findByArticleId(articleId)

    return rows.map((row) => this.toPhoto(row))
  }

  async findCovers(articleIds: string[]): Promise<PhotoOfArticle[]> {
    const rows = await this.articlePhotosRepository.findCovers(articleIds)

    return rows.map((row) => this.toPhoto(row))
  }

  async save(
    articleId: string,
    { cover, photos }: ArticlePhotosInput,
    transaction: Transaction,
  ): Promise<void> {
    const saved = await this.articlePhotosRepository.findByArticleId(
      articleId,
      transaction,
    )

    const savedCover = saved.find(({ isCover }) => isCover) ?? null
    const savedPhotos = saved.filter(({ isCover }) => !isCover)

    const nextCover = cover === undefined ? savedCover : cover
    const nextPhotos = photos ?? savedPhotos

    if (nextPhotos.some(({ fileId }) => fileId === nextCover?.fileId)) {
      throw new ValidationException({ cover: FIELD_ERROR_CODE.TAKEN })
    }

    const listed = await this.photosService.exchangeFiles(
      ARTICLE_PHOTO_SIZES_JOB,
      saved,
      nextCover ? [nextCover, ...nextPhotos] : nextPhotos,
      transaction,
    )

    const fileIds = listed.map(({ fileId }) => fileId)

    await this.articlePhotosRepository.removeLeftOut(
      articleId,
      fileIds,
      transaction,
    )

    if (listed.length === 0) return

    const rows = listed.map((photo) => ({
      ...photo,
      articleId,
      isCover: photo.fileId === nextCover?.fileId,
    }))

    await this.articlePhotosRepository.save(rows, transaction)
  }

  private toPhoto({ id, sizes, ...photo }: ArticlePhotoRow): PhotoOfArticle {
    return { ...photo, sizes: this.photosService.toSizes(id, sizes) }
  }
}
