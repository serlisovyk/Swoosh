import {
  CENTS_IN_DOLLAR,
  COLOR_SIZES_MAX,
  DESCRIPTION_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PRICE_MAX,
  PRODUCT_PHOTOS_MAX,
  RELEASE_YEAR_MAX,
  RELEASE_YEAR_MIN,
  SIZE_MAX,
  SIZE_MIN,
} from '@swoosh/shared'
import type { ColorValues, ProductState, StateButtons } from '../types'
import { GENDER_OPTIONS, PRODUCT_STATE } from './products.constants'

export const PRICE_PATTERN = /^(\d+)(?:\.(\d{1,2}))?$/

export const SIZE_PATTERN = /^\d+(\.\d)?$/

export const SIZE_SEPARATOR_PATTERN = /[,\s]+/

export const RELEASE_YEAR_PATTERN = /^\d{4}$/

export const NEW_COLOR_HEX = '#000000'

export const EMPTY_COLOR: ColorValues = {
  colorId: '',
  name: '',
  hex: NEW_COLOR_HEX,
  sizes: '',
}

export const SHOWN_GENDERS = GENDER_OPTIONS.flatMap(({ gender, label }) =>
  gender ? [{ value: gender, label }] : [],
)

export const DESCRIPTION_ROWS = 6

export const ADDRESS_FOLLOWS_HINT = 'Follows the name until you change it'

const PRICE_EXAMPLE = 'for example 129 or 129.90'

const PRICE_INVALID_MESSAGE = `Enter dollars from 0.01 to ${PRICE_MAX / CENTS_IN_DOLLAR}, ${PRICE_EXAMPLE}.`

const TOO_LONG_MESSAGE = `Up to ${NAME_MAX_LENGTH} characters.`

export const PRODUCT_MESSAGES = {
  name: { REQUIRED: 'Enter a name.', TOO_LONG: TOO_LONG_MESSAGE },
  description: {
    REQUIRED: 'Enter a description.',
    TOO_LONG: `A description has up to ${DESCRIPTION_MAX_LENGTH} characters.`,
  },
  categoryId: {
    REQUIRED: 'Choose a category.',
    INVALID: 'Choose a category.',
  },
  gender: { REQUIRED: 'Choose whom the pair is for.' },
  price: { REQUIRED: 'Enter a price.', INVALID: PRICE_INVALID_MESSAGE },
  oldPrice: {
    INVALID: PRICE_INVALID_MESSAGE,
    BELOW_MINIMUM: 'The old price must be higher than the price.',
  },
  optionalText: { TOO_LONG: TOO_LONG_MESSAGE },
  releaseYear: {
    INVALID: `Enter a year from ${RELEASE_YEAR_MIN} to ${RELEASE_YEAR_MAX}.`,
  },
  colorName: {
    REQUIRED: 'Enter a name.',
    TOO_LONG: TOO_LONG_MESSAGE,
    TAKEN: 'Another color has this name.',
  },
  sizes: {
    REQUIRED: 'Enter the sizes.',
    INVALID: `A size is a number from ${SIZE_MIN} to ${SIZE_MAX}, with one decimal at most.`,
    TAKEN: 'A size is listed twice.',
    TOO_LONG: `A color has up to ${COLOR_SIZES_MAX} sizes.`,
  },
}

export const SIZES_HINT = 'For example: 40, 41, 42.5'

export const LAST_COLOR_REASON = 'A product has at least one color.'

export const DRAFT_NOTE = 'Buyers do not see a draft.'

export const SITE_DELAY_NOTE = 'The site shows a change within a few minutes.'

export const GUEST_REASON_ID = 'guest-product-reason'

export const GUEST_PRODUCT_NOTE = 'A guest can not change a product.'

export const NEW_PRODUCT_STATE_LABEL = 'Not created yet'

export const STOCK_BEFORE_DRAFT_NOTE =
  'Create the draft first, then add pairs here.'

export const PHOTOS_BEFORE_DRAFT_NOTE =
  'Create the draft first, then add photos here.'

export const DRAFT_CREATED_MESSAGE = 'Draft created'

export const COLORS_REFUSAL_MESSAGES = {
  TAKEN: 'Two colors have the same name.',
  INVALID:
    'The stock changed meanwhile. Check the colors and sizes and save again.',
}

export const PRODUCT_ACTION = {
  PUBLISH: 'publish',
  OVERWRITE: 'overwrite',
} as const

export const STATE_BUTTONS: Record<ProductState, StateButtons> = {
  [PRODUCT_STATE.DRAFT]: {
    submitLabel: 'Save draft',
    submitVariant: 'outline',
    submitActions: [{ value: PRODUCT_ACTION.PUBLISH, label: 'Publish' }],
  },
  [PRODUCT_STATE.ON_SALE]: { submitLabel: 'Save changes' },
  [PRODUCT_STATE.WITHDRAWN]: {
    submitLabel: 'Save changes',
    submitVariant: 'outline',
    submitActions: [
      { value: PRODUCT_ACTION.PUBLISH, label: 'Put back on sale' },
    ],
  },
}

export const PRODUCT_SAVED_MESSAGE = 'Product saved'

export const PUBLISHED_MESSAGE = 'The product is on sale'

export const TAKEN_OFF_MESSAGE = 'The product is off sale'

export const NO_CHANGES_MESSAGE = 'No changes to save'

export const NO_PHOTOS_QUESTION = {
  title: 'Publish without photos?',
  warning: "This product has no photos. The site will show 'No photo'.",
  confirmLabel: 'Publish',
}

export const PRODUCT_PHOTO_SUBJECT = {
  owner: 'a product',
  name: 'the product',
  max: PRODUCT_PHOTOS_MAX,
}

export const PAGE_STOCK_HINT =
  'Add or take off pairs, then save them with "Save stock".'

export const CONFLICT_MESSAGE =
  'Someone changed this product while you were editing. Nothing was saved.'

export const OVERWRITE_ACTION = {
  value: PRODUCT_ACTION.OVERWRITE,
  label: 'Save mine anyway',
}
