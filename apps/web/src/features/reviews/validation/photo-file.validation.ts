import { IMAGE_MAX_BYTES, REVIEW_PHOTOS_MAX } from '@swoosh/shared'
import {
  PHOTO_FILE_REFUSALS,
  REVIEW_PHOTO_TYPES,
} from '../constants/review-photos.constants'

export function checkPhotoFile(file: File, photoCount: number) {
  if (!REVIEW_PHOTO_TYPES.includes(file.type)) {
    return PHOTO_FILE_REFUSALS.WRONG_TYPE
  }

  if (file.size === 0) return PHOTO_FILE_REFUSALS.EMPTY

  if (file.size > IMAGE_MAX_BYTES) return PHOTO_FILE_REFUSALS.TOO_LARGE

  if (photoCount >= REVIEW_PHOTOS_MAX) return PHOTO_FILE_REFUSALS.TOO_MANY
}
