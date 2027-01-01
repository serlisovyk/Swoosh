export const TEXT_FIELD_NAME = 'text'

export const DRAFT_SAVED_MESSAGE = 'Draft saved'

export const ARTICLE_SAVED_MESSAGE = 'Article saved'

export const PUBLISHED_MESSAGE = 'Article published'

export const CONFLICT_MESSAGE =
  'Someone changed this article while you were editing. Nothing was saved.'

export const PUBLISHED_NOTE =
  'This article is on the site. A change shows there within a few minutes.'

export const GUEST_NOTE = 'A guest can not change an article.'

export const SUMMARY_HINT = 'Shown in the list of articles.'

export const ADDRESS_FOLLOWS_HINT = 'Follows the title until you change it'

export const PROCESSING_PICTURE_NOTE = 'This photo is being processed.'

export const FAILED_PICTURE_NOTE = 'This photo can not be processed.'

export const NO_FILE_PROBLEM = 'Choose a file.'

export const NO_DESCRIPTION_PROBLEM = 'Describe the photo.'

export const NEW_ARTICLE_STATE_LABEL = 'New'

export const PREVIEW_DELAY_MS = 300

export const PUBLISH_ACTION = { value: 'publish', label: 'Publish' }

export const DRAFT_BUTTONS = {
  submitLabel: 'Save draft',
  submitVariant: 'outline' as const,
  submitActions: [PUBLISH_ACTION],
}

export const PUBLISHED_BUTTONS = { submitLabel: 'Save' }

export const TEXT_PANE = { WRITE: 'WRITE', PREVIEW: 'PREVIEW' } as const

export const PANE_BUTTONS = [
  { pane: TEXT_PANE.WRITE, label: 'Write' },
  { pane: TEXT_PANE.PREVIEW, label: 'Preview' },
]

export const ARTICLE_COVER_SUBJECT = {
  owner: 'an article',
  name: 'the article',
  max: 1,
  addLabel: 'Add cover',
}

export const TEXT_PHOTO_LIMIT = { owner: 'an article', max: 1 }
