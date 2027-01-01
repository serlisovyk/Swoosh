import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  CreateReviewUploadDocument,
  FinishReviewUploadDocument,
} from '@/shared/graphql/generated'
import { putFile } from '../api/review-photos'
import { PHOTO_NOT_STORED_MESSAGE, PHOTO_UPLOAD_MESSAGES } from '../constants'
import type { PhotoUpload } from '../types'

export function useUploadReviewPhotoMutation(productId: string) {
  const [createUpload] = useMutation(CreateReviewUploadDocument)
  const [finishUpload] = useMutation(FinishReviewUploadDocument)

  async function uploadPhoto(file: File): Promise<PhotoUpload> {
    const input = { productId, contentType: file.type, size: file.size }

    try {
      const { data } = await createUpload({ variables: { input } })

      const upload = data?.createReviewUpload

      if (!upload) return { failure: PHOTO_NOT_STORED_MESSAGE }

      const isStored = await putFile(upload.url, file)

      if (!isStored) return { failure: PHOTO_NOT_STORED_MESSAGE }

      await finishUpload({ variables: { id: upload.id } })

      return { fileId: upload.id }
    } catch (error) {
      const { code, message } = toApiFailure(error)

      return { failure: PHOTO_UPLOAD_MESSAGES[code] ?? message }
    }
  }

  return { uploadPhoto }
}
