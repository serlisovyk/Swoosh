import { useMutation } from '@apollo/client/react'
import { toApiFailure } from '@/shared/apollo'
import {
  CreateUploadDocument,
  FinishUploadDocument,
} from '@/shared/graphql/generated'
import { putFile } from '../api'
import { NOT_STORED_FAILURE, UPLOAD_FAILURES } from '../constants'
import type { PhotoUpload } from '../types'

export function useUploadPhotoMutation() {
  const [createUpload] = useMutation(CreateUploadDocument)
  const [finishUpload] = useMutation(FinishUploadDocument)

  async function uploadPhoto(file: File): Promise<PhotoUpload> {
    const input = { contentType: file.type, size: file.size }

    try {
      const { data } = await createUpload({ variables: { input } })

      const upload = data?.createUpload

      if (!upload) return { failure: NOT_STORED_FAILURE }

      const isStored = await putFile(upload.url, file)

      if (!isStored) return { failure: NOT_STORED_FAILURE }

      await finishUpload({ variables: { id: upload.id } })

      return { fileId: upload.id }
    } catch (error) {
      const { code, message } = toApiFailure(error)

      return { failure: UPLOAD_FAILURES[code] ?? message }
    }
  }

  return { uploadPhoto }
}
