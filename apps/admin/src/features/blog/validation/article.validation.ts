import {
  ARTICLE_PHOTOS_MAX,
  ARTICLE_SUMMARY_MAX_LENGTH,
  ARTICLE_TEXT_MAX_LENGTH,
  ARTICLE_TITLE_MAX_LENGTH,
  FIELD_ERROR_CODE,
  PHOTO_ALT_MAX_LENGTH,
} from '@swoosh/shared'
import { findTextImages, findTextPhotos } from '../utils'
import type { TextFiles } from '../types'

export function checkTitle(title: string) {
  if (title.trim().length > ARTICLE_TITLE_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}

export function checkSummary(summary: string) {
  if (summary.trim().length > ARTICLE_SUMMARY_MAX_LENGTH) {
    return FIELD_ERROR_CODE.TOO_LONG
  }
}

export function checkText(
  text: string,
  { knownFileIds, coverFileId }: TextFiles,
) {
  if (text.length > ARTICLE_TEXT_MAX_LENGTH) return FIELD_ERROR_CODE.TOO_LONG

  const images = findTextImages(text)
  const photos = findTextPhotos(text)

  if (images.some(({ alt }) => !alt)) return FIELD_ERROR_CODE.TOO_SHORT

  if (images.some(({ alt }) => alt.length > PHOTO_ALT_MAX_LENGTH)) {
    return FIELD_ERROR_CODE.INVALID
  }

  if (photos.length > ARTICLE_PHOTOS_MAX) return FIELD_ERROR_CODE.USED_UP

  if (photos.some(({ fileId }) => fileId === coverFileId)) {
    return FIELD_ERROR_CODE.TAKEN
  }

  if (photos.some(({ fileId }) => !knownFileIds.includes(fileId))) {
    return FIELD_ERROR_CODE.UNAVAILABLE
  }
}
