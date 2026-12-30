import {
  API_FAILURE_CODE,
  BYTES_IN_MEGABYTE,
  IMAGE_MAX_BYTES,
  IMAGE_TYPE,
} from '@swoosh/shared'
import { SESSION_ENDED_UNSAVED_MESSAGE } from '@/shared/unsaved-work'

export const PHOTO_FILE_HINT = `JPEG, PNG or WebP up to ${IMAGE_MAX_BYTES / BYTES_IN_MEGABYTE} MB.`

export const SENDING_STATUS = 'Sending'

export const PROCESSING_STATUS = 'Processing'

export const UNUSABLE_STATUS =
  'This picture can not be processed. Remove it and add another file.'

export const DESCRIPTION_PROBLEM = 'Enter a description.'

export const SENDING_PROBLEM = 'Wait until the photos are sent, then save.'

export const NOT_SENT_PROBLEM =
  'This photo was not sent. Try again or remove it.'

export const NOT_STORED_FAILURE =
  'The file did not reach the storage. Try again.'

export const EXPIRED_FAILURE = 'This file waited too long.'

export const FILE_NOT_FOUND_MESSAGE = 'File not found'

export const ADD_PHOTOS_ID = 'photos-add'

export const PHOTO_FILES_LABEL = 'Photo files'

export const PHOTO_ACCEPT = Object.values(IMAGE_TYPE).join(',')

export const POLL_INTERVAL_MS = 5000

export const POLL_ATTEMPTS_MAX = 24

export const PHOTO_STATUS = {
  SENDING: 'SENDING',
  SENT: 'SENT',
  NOT_SENT: 'NOT_SENT',
  PROCESSING: 'PROCESSING',
  READY: 'READY',
  UNUSABLE: 'UNUSABLE',
} as const

export const UPLOAD_FAILURES: Partial<Record<string, string>> = {
  [API_FAILURE_CODE.VALIDATION_FAILED]:
    'This file is not a JPEG, PNG or WebP picture.',
  [API_FAILURE_CODE.UNAUTHORIZED]: SESSION_ENDED_UNSAVED_MESSAGE,
}
