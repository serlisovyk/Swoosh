export const IMAGE_TYPE = {
  JPEG: 'image/jpeg',
  PNG: 'image/png',
  WEBP: 'image/webp',
} as const

export const FILE_STATE = {
  PENDING: 'PENDING',
  READY: 'READY',
  USED: 'USED',
  REMOVING: 'REMOVING',
} as const

export const IMAGE_SIGNATURES = [
  { type: IMAGE_TYPE.JPEG, pattern: /^ffd8ff/ },
  { type: IMAGE_TYPE.PNG, pattern: /^89504e470d0a1a0a/ },
  { type: IMAGE_TYPE.WEBP, pattern: /^52494646.{8}57454250/ },
]

export const IMAGE_SIGNATURE_LENGTH = 12

export const UPLOAD_KEY_PREFIX = 'uploads'

export const FILE_KEY_PREFIX = 'files'

export const OWNER_UNUSED_FILES_MAX = 10

export const ABANDONED_FILES_JOB = 'remove-abandoned-files'

export const ABANDONED_FILES_CRON = '0 3 * * *'

export const ABANDONED_AFTER_MS = 24 * 60 * 60 * 1000

export const ABANDONED_FILES_LIMIT = 1000

export const FILES_LEFT_MESSAGE = 'Some abandoned files were not removed'

export const TOO_MANY_UNUSED_FILES_MESSAGE = 'Too many unused files'

export const FILE_NOT_FOUND_MESSAGE = 'File not found'

export const FILE_CHANGED_MESSAGE = 'The file changed while it was checked'

export const FILE_NOT_INSERTED_MESSAGE = 'No file was inserted'
