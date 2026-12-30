import { useState } from 'react'
import { useUploadPhotoMutation } from '../queries'
import { addPhotoFiles } from '../utils'
import type { PhotoSubject } from '../types'
import type { usePhotoDrafts } from './use-photo-drafts'

export function usePhotoSending(
  list: ReturnType<typeof usePhotoDrafts>,
  subject: PhotoSubject,
) {
  const [refusals, setRefusals] = useState<string[]>([])

  const { uploadPhoto } = useUploadPhotoMutation()

  async function send(key: string, file: File) {
    list.update(key, { fileId: undefined, failure: undefined })

    const upload = await uploadPhoto(file)

    list.update(key, upload)
  }

  function add(files: File[]) {
    const added = addPhotoFiles(list.drafts, files, subject)

    setRefusals(added.refusals)
    list.append(added.photos)

    for (const { key, file } of added.photos) {
      if (file) void send(key, file)
    }
  }

  function retry(key: string) {
    const draft = list.drafts.find((photo) => photo.key === key)

    if (draft?.file) void send(key, draft.file)
  }

  return { refusals, clearRefusals: () => setRefusals([]), add, retry }
}
