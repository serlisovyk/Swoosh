import type { DescribedPhotoAnswer } from './photo-answers.types'

export interface ArticleWithPhotos {
  cover: DescribedPhotoAnswer | null
  photos: DescribedPhotoAnswer[]
}

export interface ArticlePhotosAnswer {
  data: { adminArticle: ArticleWithPhotos }
}
