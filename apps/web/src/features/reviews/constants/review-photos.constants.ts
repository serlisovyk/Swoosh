import {
  BYTES_IN_MEGABYTE,
  IMAGE_MAX_BYTES,
  REVIEW_PHOTOS_MAX,
} from '@swoosh/shared'
import { API_FAILURE_CODE } from '@/shared/apollo'
import type { ReviewRefusal } from '../types'

export const REVIEW_PHOTO_HINT = `JPEG, PNG or WebP up to ${IMAGE_MAX_BYTES / BYTES_IN_MEGABYTE} MB, at most ${REVIEW_PHOTOS_MAX}`

export const PHOTO_NOT_STORED_MESSAGE =
  'The file did not reach the storage. Try again.'

export const REVIEW_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const PHOTO_FILE_REFUSALS = {
  WRONG_TYPE: 'only JPEG, PNG and WebP are taken.',
  EMPTY: 'the file is empty.',
  TOO_LARGE: `the file is larger than ${IMAGE_MAX_BYTES / BYTES_IN_MEGABYTE} MB.`,
  TOO_MANY: `a review has at most ${REVIEW_PHOTOS_MAX} photos.`,
} as const

export const REVIEW_PHOTO_LIMIT = {
  owner: 'a review',
  max: REVIEW_PHOTOS_MAX,
} as const

export const PHOTO_UPLOAD_MESSAGES: Partial<Record<string, string>> = {
  [API_FAILURE_CODE.CONFLICT]:
    'Too many photos wait unused. Try again in a day or two.',
  [API_FAILURE_CODE.VALIDATION_FAILED]:
    'This file is not a JPEG, PNG or WebP picture.',
}

export const PHOTOS_NOT_SENT: ReviewRefusal = {
  message: 'Some photos were not sent. Try again or remove them.',
}
