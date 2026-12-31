import {
  ARTICLE_PHOTOS_MAX,
  ARTICLE_SUMMARY_MAX_LENGTH,
  ARTICLE_TEXT_MAX_LENGTH,
  ARTICLE_TITLE_MAX_LENGTH,
  PHOTO_ALT_MAX_LENGTH,
} from '@swoosh/shared'

export const ARTICLE_MESSAGES = {
  title: {
    REQUIRED: 'Enter a title.',
    TOO_LONG: `A title is up to ${ARTICLE_TITLE_MAX_LENGTH} characters.`,
  },
  topic: { REQUIRED: 'Choose a topic.' },
  summary: {
    REQUIRED: 'Enter a summary.',
    TOO_LONG: `A summary is up to ${ARTICLE_SUMMARY_MAX_LENGTH} characters.`,
  },
  text: {
    REQUIRED: 'Enter the text.',
    TOO_LONG: `A text is up to ${ARTICLE_TEXT_MAX_LENGTH.toLocaleString('en-US')} characters.`,
    TOO_SHORT: 'Describe every photo',
    INVALID: `A description is up to ${PHOTO_ALT_MAX_LENGTH} characters`,
    USED_UP: `Up to ${ARTICLE_PHOTOS_MAX} photos in an article`,
    UNAVAILABLE: 'The text names a photo that is not here',
    TAKEN: 'The cover can not be repeated in the text',
    EXPIRED: 'This file waited too long. Add the photo again',
  },
}
