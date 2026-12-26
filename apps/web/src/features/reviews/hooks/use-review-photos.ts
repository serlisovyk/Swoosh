import { useState } from 'react'
import type { OwnReviewCardFragment } from '@/shared/graphql/generated'
import { useUploadReviewPhotoMutation } from '../queries'
import { addPhotoFiles, isUnsentPhoto, toPhotoDrafts } from '../utils'

export function useReviewPhotos(
  productId: string,
  review: OwnReviewCardFragment | undefined,
) {
  const [photos, setPhotos] = useState(() => toPhotoDrafts(review))
  const [refusals, setRefusals] = useState<string[]>([])
  const [uploadProgress, setUploadProgress] = useState<string>()

  const { uploadPhoto } = useUploadReviewPhotoMutation(productId)

  function addPhotos(files: File[]) {
    const added = addPhotoFiles(photos, files)

    setPhotos(added.nextPhotos)
    setRefusals(added.refusals)
  }

  function removePhoto(key: string) {
    setPhotos(photos.filter((photo) => photo.key !== key))
    setRefusals([])
  }

  async function uploadPhotos() {
    const unsentPhotos = photos.filter(isUnsentPhoto)

    let sentPhotos = photos

    for (const [index, { key, file }] of unsentPhotos.entries()) {
      setUploadProgress(
        `Uploading photos: ${index + 1} of ${unsentPhotos.length}`,
      )

      const upload = await uploadPhoto(file)

      sentPhotos = sentPhotos.map((photo) =>
        photo.key === key ? { ...photo, failure: undefined, ...upload } : photo,
      )
      setPhotos(sentPhotos)
    }

    setUploadProgress(undefined)

    if (sentPhotos.some(isUnsentPhoto)) return

    return sentPhotos
      .map((photo) => photo.fileId)
      .filter((fileId) => fileId !== undefined)
  }

  return {
    photos,
    refusals,
    uploadProgress,
    addPhotos,
    removePhoto,
    uploadPhotos,
  }
}
