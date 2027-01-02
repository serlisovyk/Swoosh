import type { INestApplicationContext } from '@nestjs/common'
import { IMAGE_TYPE } from '@swoosh/shared'
import { UploadsService, type Upload } from '@/modules/platform/uploads'
import { drawTestPicture } from './test-picture.utils'

export async function putPhoto(
  { url }: Upload,
  body: Buffer<ArrayBuffer>,
): Promise<void> {
  const headers = { 'content-type': IMAGE_TYPE.JPEG }

  const response = await fetch(url, { method: 'PUT', headers, body })

  if (!response.ok) {
    throw new Error(`The storage refused a photo: ${response.status}`)
  }
}

export async function uploadPhoto(
  app: INestApplicationContext,
): Promise<string> {
  const uploads = app.get(UploadsService)
  const body = await drawTestPicture()

  const upload = await uploads.createUpload({
    contentType: IMAGE_TYPE.JPEG,
    size: body.byteLength,
  })

  await putPhoto(upload, body)
  await uploads.finishUpload(upload.id)

  return upload.id
}
