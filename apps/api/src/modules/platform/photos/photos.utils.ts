import { PHOTO_KEY_PREFIX } from './photos.constants'

export function toPhotoKey(photoId: string, targetWidth: number): string {
  return `${PHOTO_KEY_PREFIX}/${photoId}-${targetWidth}.webp`
}
