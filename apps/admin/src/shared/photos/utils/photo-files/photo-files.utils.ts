import { checkPhotoFile } from '@swoosh/shared'
import type { AddedPhotos, DraftPhoto, PhotoSubject } from '../../types'

export function addPhotoFiles(
  drafts: DraftPhoto[],
  files: File[],
  subject: PhotoSubject,
): AddedPhotos {
  const photos: DraftPhoto[] = []
  const refusals: string[] = []

  for (const file of files) {
    const photoCount = drafts.length + photos.length
    const refusal = checkPhotoFile(file, photoCount, subject)

    if (refusal) {
      refusals.push(`${file.name}: ${refusal}`)

      continue
    }

    const previewUrl = URL.createObjectURL(file)

    photos.push({
      key: previewUrl,
      fileId: undefined,
      alt: '',
      file,
      previewUrl,
      failure: undefined,
      isChecked: false,
    })
  }

  return { photos, refusals: [...new Set(refusals)] }
}

export function releasePreviews(previewUrls: string[]) {
  for (const url of previewUrls) URL.revokeObjectURL(url)
}

export function toFullMessage({ owner, max }: PhotoSubject) {
  const sentenceStart = owner.charAt(0).toUpperCase() + owner.slice(1)

  return `${sentenceStart} has at most ${max} photos.`
}
