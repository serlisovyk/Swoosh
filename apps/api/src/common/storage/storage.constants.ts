export const UPLOAD_LINK_LIFETIME_SECONDS = 5 * 60

export const DOWNLOAD_LINK_LIFETIME_SECONDS = 60 * 60

export const SIGNED_UPLOAD_HEADERS = new Set(['content-type', 'content-length'])

export const STORAGE_CONNECT_TIMEOUT_MS = 5000

export const STORAGE_REQUEST_TIMEOUT_MS = 10_000

export const MISSING_OBJECT_ERROR = 'NoSuchKey'

export const UNCOPIED_OBJECT_ERRORS = [
  MISSING_OBJECT_ERROR,
  'PreconditionFailed',
]
