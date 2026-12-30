import { BYTES_IN_MEGABYTE } from './format.constants'
import { IMAGE_MAX_BYTES } from './field-limits'

export const PHOTO_FILE_REFUSALS = {
  WRONG_TYPE: 'only JPEG, PNG and WebP are taken.',
  EMPTY: 'the file is empty.',
  TOO_LARGE: `the file is larger than ${IMAGE_MAX_BYTES / BYTES_IN_MEGABYTE} MB.`,
} as const

export const IMAGE_TYPE = {
  JPEG: 'image/jpeg',
  PNG: 'image/png',
  WEBP: 'image/webp',
} as const
