import {
  IMAGE_MAX_BYTES,
  IMAGE_TYPE,
  PHOTO_FILE_REFUSALS,
} from '../../constants'
import type { PhotoFile, PhotoLimit } from '../../types'

export function checkPhotoFile(
  { type, size }: PhotoFile,
  photoCount: number,
  { owner, max }: PhotoLimit,
): string | undefined {
  const isImage = Object.values<string>(IMAGE_TYPE).includes(type)

  if (!isImage) return PHOTO_FILE_REFUSALS.WRONG_TYPE

  if (size === 0) return PHOTO_FILE_REFUSALS.EMPTY

  if (size > IMAGE_MAX_BYTES) return PHOTO_FILE_REFUSALS.TOO_LARGE

  const noun = max === 1 ? 'photo' : 'photos'

  if (photoCount >= max) return `${owner} has at most ${max} ${noun}.`
}
