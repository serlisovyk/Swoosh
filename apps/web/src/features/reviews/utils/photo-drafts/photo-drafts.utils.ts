import { checkPhotoFile } from '@swoosh/shared'
import type { OwnReviewCardFragment } from '@/shared/graphql/generated'
import { REVIEW_PHOTO_LIMIT } from '../../constants'
import type { ReviewPhotoDraft, UnsentPhotoDraft } from '../../types'

export function toPhotoDrafts(review: OwnReviewCardFragment | undefined) {
  const photos = review?.photos ?? []

  return photos.map(({ fileId, sizes }, index): ReviewPhotoDraft => {
    return { key: fileId, fileId, name: `photo ${index + 1}`, sizes }
  })
}

export function addPhotoFiles(photos: ReviewPhotoDraft[], files: File[]) {
  const nextPhotos = [...photos]
  const refusals: string[] = []

  for (const [index, file] of files.entries()) {
    const refusal = checkPhotoFile(file, nextPhotos.length, REVIEW_PHOTO_LIMIT)

    if (refusal) {
      refusals.push(`${file.name}: ${refusal}`)

      continue
    }

    const key = `${Date.now()}-${index}-${file.name}`

    nextPhotos.push({ key, name: file.name, sizes: [], file })
  }

  return { nextPhotos, refusals: [...new Set(refusals)] }
}

export function isUnsentPhoto(
  photo: ReviewPhotoDraft,
): photo is UnsentPhotoDraft {
  return Boolean(photo.file) && !photo.fileId
}
