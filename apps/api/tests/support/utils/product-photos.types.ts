import type { DescribedPhotoAnswer } from './photo-answers.types'

export interface ProductPhotosAnswer {
  data: { product: { photos: DescribedPhotoAnswer[] } }
}
