import { useState } from 'react'
import { checkPhotoFile } from '@swoosh/shared'
import { useUploadPhotoMutation } from '@/shared/photos'
import {
  NO_DESCRIPTION_PROBLEM,
  NO_FILE_PROBLEM,
  TEXT_PHOTO_LIMIT,
} from '../constants'
import type { PhotoDialog } from '../types'

export function usePhotoAdding({
  insert,
  isSending,
  setIsSending,
}: PhotoDialog) {
  const [file, setFile] = useState<File>()
  const [alt, setAlt] = useState('')
  const [isChecked, setIsChecked] = useState(false)
  const [failure, setFailure] = useState<string>()

  const { uploadPhoto } = useUploadPhotoMutation()

  const refusal = file && checkPhotoFile(file, 0, TEXT_PHOTO_LIMIT)
  const fileProblem = isChecked && !file ? NO_FILE_PROBLEM : refusal
  const altProblem =
    isChecked && !alt.trim() ? NO_DESCRIPTION_PROBLEM : undefined

  async function send() {
    setIsChecked(true)

    const description = alt.trim()

    if (!file || refusal || !description || isSending) return

    setFailure(undefined)
    setIsSending(true)

    const upload = await uploadPhoto(file)

    setIsSending(false)

    if (!upload.fileId) {
      setFailure(upload.failure)
      return
    }

    insert({
      fileId: upload.fileId,
      alt: description,
      previewUrl: URL.createObjectURL(file),
    })
  }

  return {
    alt,
    fileProblem,
    altProblem,
    failure,
    isSending,
    chooseFile: setFile,
    changeAlt: setAlt,
    send,
  }
}
