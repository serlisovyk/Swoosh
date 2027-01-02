import { BYTES_IN_MEGABYTE } from '../format.constants'

export const EMAIL_MAX_LENGTH = 254

export const PASSWORD_MIN_LENGTH = 6

export const PASSWORD_MAX_LENGTH = 128

export const NAME_MAX_LENGTH = 100

export const NAME_PART_MAX_LENGTH = 49

export const ADDRESS_MAX_LENGTH = 100

export const SHOP_PHONE_MAX_LENGTH = 30

export const SHOP_ADDRESS_MAX_LENGTH = 200

export const OPENING_HOURS_MAX_LENGTH = 100

export const MESSAGE_MAX_LENGTH = 1000

export const CANCELLATION_REASON_MAX_LENGTH = 500

export const STAFF_NOTE_MAX_LENGTH = 1000

export const DESCRIPTION_MAX_LENGTH = 2000

export const PAGE_TITLE_MAX_LENGTH = 100

export const PAGE_DESCRIPTION_MAX_LENGTH = 300

export const ARTICLE_TITLE_MAX_LENGTH = 150

export const ARTICLE_SUMMARY_MAX_LENGTH = 300

export const ARTICLE_TEXT_MAX_LENGTH = 30_000

export const SLUG_MAX_LENGTH = 100

export const REVIEW_TEXT_MAX_LENGTH = 2000

export const REVIEW_RATING_MIN = 1

export const REVIEW_RATING_MAX = 5

export const REVIEW_PHOTOS_MAX = 5

export const PRICE_MAX = 100_000_000

export const ONLINE_PAYMENT_MAX = 1_000_000

export const PRODUCT_COLORS_MAX = 20

export const COLOR_SIZES_MAX = 30

export const PRODUCT_PHOTOS_MAX = 10

export const ARTICLE_PHOTOS_MAX = 20

export const PHOTO_ALT_MAX_LENGTH = 200

export const SIZE_MIN = 15

export const SIZE_MAX = 60

export const RELEASE_YEAR_MIN = 1900

export const RELEASE_YEAR_MAX = 2100

export const STOCK_CHANGE_MAX = 100_000

export const STOCK_LIST_MAX = 500

export const FAVORITES_MAX = 200

export const CART_ITEMS_MAX = 20

export const CART_ITEM_QUANTITY_MAX = 10

export const PROMO_CODE_MAX_LENGTH = 30

export const PROMO_CODE_USES_MAX = 1_000_000

export const PROMO_CODE_PERCENT_MAX = 100

export const SEARCH_TEXT_MIN_LENGTH = 2

export const SEARCH_TEXT_MAX_LENGTH = 100

export const IMAGE_MAX_BYTES = 5 * BYTES_IN_MEGABYTE

export const UNQUOTED_ASCII_PATTERN = /^[!#-~]+$/

export const PHONE_PATTERN = /^\d{1,20}$/

export const SHOP_PHONE_PATTERN = /^[\d ()+-]+$/

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export const NOT_IN_SLUG_PATTERN = /[^a-z0-9]+/g

export const SLUG_EDGE_PATTERN = /^-|-$/g

export const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i
