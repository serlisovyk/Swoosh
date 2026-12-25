import { toSeconds, hours } from '@/shared/utils'

export const PHOTO_KEY_PREFIX = 'files/photos'

export const PHOTO_CONTENT_TYPE = 'image/webp'

export const PHOTO_SIZES_RETRY = {
  retryLimit: 20,
  retryDelayMax: toSeconds(hours(1)),
}
