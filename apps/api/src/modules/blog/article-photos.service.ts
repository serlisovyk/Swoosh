import { Injectable } from '@nestjs/common'
import type { Transaction } from '@/common/database'
import { PhotosService, type PhotoInput } from '@/modules/photos'
import { ArticlePhotosRepository } from './article-photos.repository'
import { ARTICLE_PHOTO_SIZES_JOB } from './blog.constants'
import type { ArticlePhotoRow, PhotoOfArticle } from './blog.types'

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

  async saveCover(
    articleId: string,
    cover: PhotoInput | null,
    transaction: Transaction,
  ): Promise<void> {
    const saved = await this.articlePhotosRepository.findByArticleId(
      articleId,
      transaction,
    )

    const listed = await this.photosService.exchangeFiles(
      ARTICLE_PHOTO_SIZES_JOB,
      saved,
      cover ? [cover] : [],
      transaction,
    )

    const fileIds = listed.map(({ fileId }) => fileId)

    await this.articlePhotosRepository.removeLeftOut(
      articleId,
      fileIds,
      transaction,
    )

    if (listed.length === 0) return

    const rows = listed.map((photo) => ({ ...photo, articleId, isCover: true }))

    await this.articlePhotosRepository.save(rows, transaction)
  }

  private toPhoto({ id, sizes, ...photo }: ArticlePhotoRow): PhotoOfArticle {
    return { ...photo, sizes: this.photosService.toSizes(id, sizes) }
  }
}
