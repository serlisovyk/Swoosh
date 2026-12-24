import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import type { ObjectStart } from '@/common/storage'
import {
  FILE_KEY_PREFIX,
  IMAGE_SIGNATURES,
  UPLOAD_KEY_PREFIX,
} from './uploads.constants'
import type { FileRow } from './uploads.types'

export function toUploadKey(key: string): string {
  return `${UPLOAD_KEY_PREFIX}/${key}`
}

export function toFileKey(key: string): string {
  return `${FILE_KEY_PREFIX}/${key}`
}

export function detectImageType(start: Uint8Array): string | undefined {
  const hex = Buffer.from(start).toString('hex')

  const signature = IMAGE_SIGNATURES.find(({ pattern }) => pattern.test(hex))

  return signature?.type
}

export function findWrongFields(
  stored: ObjectStart,
  { contentType, size }: FileRow,
): FieldErrors | undefined {
  if (stored.size !== size) return { size: FIELD_ERROR_CODE.INVALID }

  if (detectImageType(stored.bytes) === contentType) return

  return { contentType: FIELD_ERROR_CODE.INVALID }
}
