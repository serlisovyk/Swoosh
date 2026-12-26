import type { INestApplicationContext } from '@nestjs/common'
import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { createValidationPipe, ValidationException } from '@/common/validation'
import {
  IMAGE_TYPE,
  UploadsService,
  type Upload,
} from '@/modules/platform/uploads'
import type { ReadPicture } from './demo-data.types'

export function toInput<T>(
  metatype: new () => T & object,
  value: object,
): Promise<T> {
  return createValidationPipe().transform(value, { type: 'body', metatype })
}

export async function createMissing<T>(
  create: () => Promise<T>,
): Promise<T | undefined> {
  try {
    return await create()
  } catch (error) {
    const isTaken =
      error instanceof ValidationException &&
      Object.values(error.fields).includes(FIELD_ERROR_CODE.TAKEN)

    if (!isTaken) throw error

    return
  }
}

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
  readPicture: ReadPicture,
  picture: string,
): Promise<string> {
  const uploads = app.get(UploadsService)
  const body = await readPicture(picture)

  const upload = await uploads.createUpload({
    contentType: IMAGE_TYPE.JPEG,
    size: body.byteLength,
  })

  await putPhoto(upload, body)
  await uploads.finishUpload(upload.id)

  return upload.id
}
