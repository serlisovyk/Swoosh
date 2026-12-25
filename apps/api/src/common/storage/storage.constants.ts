import { toSeconds, hours, minutes, seconds } from '@/shared/utils'

export const MISSING_OBJECT_ERROR = 'NoSuchKey'

export const CHECKSUM_MODE = 'WHEN_REQUIRED'

export const UPLOAD_LINK_LIFETIME_SECONDS = toSeconds(minutes(5))

export const DOWNLOAD_LINK_LIFETIME_SECONDS = toSeconds(hours(1))

export const STORAGE_CONNECT_TIMEOUT_MS = seconds(5)

export const STORAGE_REQUEST_TIMEOUT_MS = seconds(10)

export const SIGNED_UPLOAD_HEADERS = new Set(['content-type', 'content-length'])

export const UNCOPIED_OBJECT_ERRORS = [
  MISSING_OBJECT_ERROR,
  'PreconditionFailed',
]
