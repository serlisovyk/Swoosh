import type { SizedPhoto } from '../../types'

export function findMainPhoto<Photo extends SizedPhoto>(photos: Photo[]) {
  return photos.find(({ sizes }) => sizes.length > 0)
}
