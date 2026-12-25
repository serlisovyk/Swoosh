import type { INestApplication } from '@nestjs/common'
import { DatabaseService } from '@/common/database'
import { StorageService } from '@/common/storage'
import type { Upload } from '@/modules/platform/uploads'
import { askAs } from './account.utils'
import { CREATE_UPLOAD, FINISH_UPLOAD } from './uploads.constants'
import type { CreateUploadAnswer } from './uploads.types'

function isCreateUploadAnswer(value: unknown): value is CreateUploadAnswer {
  return typeof value === 'object' && value !== null && 'data' in value
}

export async function createUploadAs(
  app: INestApplication,
  cookie: string,
  contentType: string,
  size: number,
): Promise<Upload> {
  const answer = await askAs(app, cookie, CREATE_UPLOAD, {
    input: { contentType, size },
  })

  if (!isCreateUploadAnswer(answer)) throw new Error('No upload in the answer')

  return answer.data.createUpload
}

export function finishUploadAs(
  app: INestApplication,
  cookie: string,
  id: string,
): Promise<unknown> {
  return askAs(app, cookie, FINISH_UPLOAD, { id })
}

export async function findUploadKey(app: INestApplication): Promise<string> {
  const { db } = app.get(DatabaseService)

  const { rows } = await db.$client.query<{ key: string }>(
    'select key from files',
  )

  return rows[0]?.key ?? ''
}

export function fetchPublicFile(
  app: INestApplication,
  key: string,
): Promise<Response> {
  return fetch(app.get(StorageService).toPublicUrl(`files/${key}`))
}
