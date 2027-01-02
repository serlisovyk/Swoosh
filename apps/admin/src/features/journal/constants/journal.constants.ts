import {
  ARTICLE_TOPIC_LABELS,
  GENDER_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  REQUEST_STATUS_LABELS,
} from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import { ROLE_LABELS } from '@/shared/constants'
import {
  JournalAction,
  JournalField,
  JournalSection,
  ReviewStatus,
  UserRole,
} from '@/shared/graphql/generated'
import type { RequestSubject } from '../types'

export const SHOP_AUTHOR = 'Shop'

export const JOURNAL_PAGE_SIZE = 20

export const HISTORY_SIZE = 20

export const UUID_PATTERN = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i

export const NO_JOURNAL_FILTERS = { section: '', author: '' }

export const JOURNAL_SECTIONS_BY_ROLE: Record<UserRole, JournalSection[]> = {
  [UserRole.USER]: [],
  [UserRole.MANAGER]: [
    JournalSection.ORDERS,
    JournalSection.REQUESTS,
    JournalSection.REVIEWS,
  ],
  [UserRole.ADMIN]: Object.values(JournalSection),
}

export const SECTION_LABELS: Record<JournalSection, string> = {
  [JournalSection.ORDERS]: 'Orders',
  [JournalSection.PRODUCTS]: 'Products',
  [JournalSection.REQUESTS]: 'Requests',
  [JournalSection.REVIEWS]: 'Reviews',
  [JournalSection.CATEGORIES]: 'Categories',
  [JournalSection.ARTICLES]: 'Articles',
  [JournalSection.PROMO_CODES]: 'Promo codes',
  [JournalSection.STAFF]: 'Staff',
  [JournalSection.SHOP]: 'Shop',
}

export const ACTION_LABELS: Record<JournalAction, string> = {
  [JournalAction.ORDER_STATUS_CHANGED]: 'Status changed',
  [JournalAction.ORDER_PAYMENT_CHANGED]: 'Payment changed',
  [JournalAction.ORDER_NOTE_CHANGED]: 'Order changed',
  [JournalAction.PRODUCT_CREATED]: 'Product created',
  [JournalAction.PRODUCT_CHANGED]: 'Product changed',
  [JournalAction.PRODUCT_STOCK_CHANGED]: 'Stock changed',
  [JournalAction.INDIVIDUAL_ORDER_STATUS_CHANGED]:
    'Custom order status changed',
  [JournalAction.INDIVIDUAL_ORDER_NOTE_CHANGED]: 'Custom order changed',
  [JournalAction.INDIVIDUAL_ORDER_DELETED]: 'Custom order deleted',
  [JournalAction.CONTACT_REQUEST_STATUS_CHANGED]: 'Message status changed',
  [JournalAction.CONTACT_REQUEST_NOTE_CHANGED]: 'Message changed',
  [JournalAction.CONTACT_REQUEST_DELETED]: 'Message deleted',
  [JournalAction.NEWSLETTER_SUBSCRIPTION_DELETED]: 'Subscriber deleted',
  [JournalAction.REVIEW_STATUS_CHANGED]: 'Review status changed',
  [JournalAction.CATEGORY_CREATED]: 'Category created',
  [JournalAction.CATEGORY_CHANGED]: 'Category changed',
  [JournalAction.CATEGORY_DELETED]: 'Category deleted',
  [JournalAction.ARTICLE_PUBLISHED]: 'Article published',
  [JournalAction.ARTICLE_WITHDRAWN]: 'Article withdrawn',
  [JournalAction.ARTICLE_DELETED]: 'Article deleted',
  [JournalAction.ARTICLE_CREATED]: 'Article created',
  [JournalAction.ARTICLE_CHANGED]: 'Article changed',
  [JournalAction.PROMO_CODE_CREATED]: 'Promo code created',
  [JournalAction.PROMO_CODE_CHANGED]: 'Promo code changed',
  [JournalAction.STAFF_ROLE_CHANGED]: 'Role changed',
  [JournalAction.STAFF_INVITED]: 'Staff invited',
  [JournalAction.STAFF_INVITATION_RESENT]: 'Invitation resent',
  [JournalAction.STAFF_INVITATION_CANCELLED]: 'Invitation cancelled',
  [JournalAction.STAFF_JOINED]: 'Staff joined',
  [JournalAction.SHOP_CONTACTS_CHANGED]: 'Contacts changed',
  [JournalAction.DELIVERY_PRICES_CHANGED]: 'Delivery prices changed',
  [JournalAction.PICKUP_SHOP_CREATED]: 'Shop created',
  [JournalAction.PICKUP_SHOP_CHANGED]: 'Shop changed',
  [JournalAction.PAGE_TITLE_CHANGED]: 'Page changed',
}

const CUSTOM_ORDER_SUBJECT = {
  noun: 'Custom order',
  toPath: ROUTES.CUSTOM_ORDER,
}

const MESSAGE_SUBJECT = { noun: 'Message', toPath: ROUTES.MESSAGE }

export const REQUEST_SUBJECTS: Partial<Record<JournalAction, RequestSubject>> =
  {
    [JournalAction.INDIVIDUAL_ORDER_STATUS_CHANGED]: CUSTOM_ORDER_SUBJECT,
    [JournalAction.INDIVIDUAL_ORDER_NOTE_CHANGED]: CUSTOM_ORDER_SUBJECT,
    [JournalAction.INDIVIDUAL_ORDER_DELETED]: {
      noun: CUSTOM_ORDER_SUBJECT.noun,
    },
    [JournalAction.CONTACT_REQUEST_STATUS_CHANGED]: MESSAGE_SUBJECT,
    [JournalAction.CONTACT_REQUEST_NOTE_CHANGED]: MESSAGE_SUBJECT,
    [JournalAction.CONTACT_REQUEST_DELETED]: { noun: MESSAGE_SUBJECT.noun },
    [JournalAction.NEWSLETTER_SUBSCRIPTION_DELETED]: { noun: 'Subscriber' },
  }

export const LIST_SUBJECT_PATHS: Partial<Record<JournalAction, string>> = {
  [JournalAction.CATEGORY_CREATED]: ROUTES.CATEGORIES,
  [JournalAction.CATEGORY_CHANGED]: ROUTES.CATEGORIES,
  [JournalAction.PROMO_CODE_CREATED]: ROUTES.PROMO_CODES,
  [JournalAction.PROMO_CODE_CHANGED]: ROUTES.PROMO_CODES,
  [JournalAction.STAFF_ROLE_CHANGED]: ROUTES.STAFF,
  [JournalAction.STAFF_INVITED]: ROUTES.STAFF,
  [JournalAction.STAFF_INVITATION_RESENT]: ROUTES.STAFF,
  [JournalAction.STAFF_INVITATION_CANCELLED]: ROUTES.STAFF,
  [JournalAction.STAFF_JOINED]: ROUTES.STAFF,
  [JournalAction.SHOP_CONTACTS_CHANGED]: ROUTES.SHOP_DETAILS,
  [JournalAction.DELIVERY_PRICES_CHANGED]: ROUTES.SHOP_DETAILS,
  [JournalAction.PICKUP_SHOP_CREATED]: ROUTES.SHOP_DETAILS,
  [JournalAction.PICKUP_SHOP_CHANGED]: ROUTES.SHOP_DETAILS,
  [JournalAction.PAGE_TITLE_CHANGED]: ROUTES.PAGE_TITLES,
}

export const FIELD_LABELS: Record<JournalField, string> = {
  [JournalField.STATUS]: 'Status',
  [JournalField.CANCELLATION_REASON]: 'Cancellation reason',
  [JournalField.PAYMENT_STATUS]: 'Payment',
  [JournalField.NOTE]: 'Note',
  [JournalField.NAME]: 'Name',
  [JournalField.SLUG]: 'Address',
  [JournalField.PRICE]: 'Price',
  [JournalField.OLD_PRICE]: 'Old price',
  [JournalField.MATERIAL]: 'Material',
  [JournalField.GENDER]: 'Gender',
  [JournalField.COUNTRY]: 'Country',
  [JournalField.RELEASE_YEAR]: 'Release year',
  [JournalField.CATEGORY]: 'Category',
  [JournalField.IS_HIT]: 'Hit',
  [JournalField.IS_NEW]: 'New',
  [JournalField.IS_WITHDRAWN]: 'Taken off sale',
  [JournalField.DESCRIPTION]: 'Description',
  [JournalField.COLORS]: 'Colors',
  [JournalField.PHOTOS]: 'Photos',
  [JournalField.STOCK]: 'Stock',
  [JournalField.POSITION]: 'Place',
  [JournalField.CODE]: 'Code',
  [JournalField.PERCENT]: 'Percent',
  [JournalField.AMOUNT]: 'Amount',
  [JournalField.MINIMUM_SUM]: 'Minimum sum',
  [JournalField.EXPIRES_AT]: 'Ends',
  [JournalField.MAX_USES]: 'Uses limit',
  [JournalField.IS_ACTIVE]: 'Switched on',
  [JournalField.ROLE]: 'Role',
  [JournalField.EMAIL]: 'Email',
  [JournalField.PHONE]: 'Phone',
  [JournalField.COURIER_PRICE]: 'Courier price',
  [JournalField.FREE_COURIER_FROM]: 'Free courier from',
  [JournalField.ADDRESS]: 'Street address',
  [JournalField.OPENING_HOURS]: 'Opening hours',
  [JournalField.IS_OPEN]: 'Open',
  [JournalField.TITLE]: 'Title',
  [JournalField.TOPIC]: 'Topic',
  [JournalField.SUMMARY]: 'Summary',
  [JournalField.TEXT]: 'Text',
  [JournalField.COVER]: 'Cover',
}

export const FACT_WORDS: Partial<Record<JournalField, string>> = {
  [JournalField.CANCELLATION_REASON]: 'given',
}

const BOOLEAN_LABELS = { true: 'Yes', false: 'No' }

const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  [ReviewStatus.PENDING]: 'Pending',
  [ReviewStatus.PUBLISHED]: 'Published',
  [ReviewStatus.REJECTED]: 'Rejected',
}

const EVERY_STATUS_LABELS = {
  ...ORDER_STATUS_LABELS,
  ...REQUEST_STATUS_LABELS,
  ...REVIEW_STATUS_LABELS,
}

export const VALUE_LABELS: Partial<
  Record<JournalField, Record<string, string>>
> = {
  [JournalField.STATUS]: EVERY_STATUS_LABELS,
  [JournalField.PAYMENT_STATUS]: PAYMENT_STATUS_LABELS,
  [JournalField.GENDER]: GENDER_LABELS,
  [JournalField.IS_HIT]: BOOLEAN_LABELS,
  [JournalField.IS_NEW]: BOOLEAN_LABELS,
  [JournalField.IS_WITHDRAWN]: BOOLEAN_LABELS,
  [JournalField.IS_ACTIVE]: BOOLEAN_LABELS,
  [JournalField.ROLE]: ROLE_LABELS,
  [JournalField.IS_OPEN]: BOOLEAN_LABELS,
  [JournalField.TOPIC]: ARTICLE_TOPIC_LABELS,
}

export const PRICE_FIELDS: JournalField[] = [
  JournalField.PRICE,
  JournalField.OLD_PRICE,
  JournalField.AMOUNT,
  JournalField.MINIMUM_SUM,
  JournalField.COURIER_PRICE,
  JournalField.FREE_COURIER_FROM,
]

export const DATE_TIME_FIELDS: JournalField[] = [JournalField.EXPIRES_AT]
