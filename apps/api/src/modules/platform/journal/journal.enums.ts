import { registerEnumType } from '@nestjs/graphql'

export const JOURNAL_SECTION = {
  ORDERS: 'ORDERS',
  PRODUCTS: 'PRODUCTS',
  REQUESTS: 'REQUESTS',
  REVIEWS: 'REVIEWS',
  CATEGORIES: 'CATEGORIES',
  ARTICLES: 'ARTICLES',
  PROMO_CODES: 'PROMO_CODES',
  STAFF: 'STAFF',
  SHOP: 'SHOP',
} as const

export const JOURNAL_ACTION = {
  ORDER_STATUS_CHANGED: 'ORDER_STATUS_CHANGED',
  ORDER_PAYMENT_CHANGED: 'ORDER_PAYMENT_CHANGED',
  ORDER_NOTE_CHANGED: 'ORDER_NOTE_CHANGED',
  PRODUCT_CREATED: 'PRODUCT_CREATED',
  PRODUCT_CHANGED: 'PRODUCT_CHANGED',
  PRODUCT_STOCK_CHANGED: 'PRODUCT_STOCK_CHANGED',
  INDIVIDUAL_ORDER_STATUS_CHANGED: 'INDIVIDUAL_ORDER_STATUS_CHANGED',
  INDIVIDUAL_ORDER_NOTE_CHANGED: 'INDIVIDUAL_ORDER_NOTE_CHANGED',
  INDIVIDUAL_ORDER_DELETED: 'INDIVIDUAL_ORDER_DELETED',
  CONTACT_REQUEST_STATUS_CHANGED: 'CONTACT_REQUEST_STATUS_CHANGED',
  CONTACT_REQUEST_NOTE_CHANGED: 'CONTACT_REQUEST_NOTE_CHANGED',
  CONTACT_REQUEST_DELETED: 'CONTACT_REQUEST_DELETED',
  NEWSLETTER_SUBSCRIPTION_DELETED: 'NEWSLETTER_SUBSCRIPTION_DELETED',
  REVIEW_STATUS_CHANGED: 'REVIEW_STATUS_CHANGED',
  CATEGORY_CREATED: 'CATEGORY_CREATED',
  CATEGORY_CHANGED: 'CATEGORY_CHANGED',
  CATEGORY_DELETED: 'CATEGORY_DELETED',
  ARTICLE_PUBLISHED: 'ARTICLE_PUBLISHED',
  ARTICLE_WITHDRAWN: 'ARTICLE_WITHDRAWN',
  ARTICLE_DELETED: 'ARTICLE_DELETED',
  ARTICLE_CREATED: 'ARTICLE_CREATED',
  ARTICLE_CHANGED: 'ARTICLE_CHANGED',
  PROMO_CODE_CREATED: 'PROMO_CODE_CREATED',
  PROMO_CODE_CHANGED: 'PROMO_CODE_CHANGED',
  STAFF_ROLE_CHANGED: 'STAFF_ROLE_CHANGED',
  STAFF_INVITED: 'STAFF_INVITED',
  STAFF_INVITATION_RESENT: 'STAFF_INVITATION_RESENT',
  STAFF_INVITATION_CANCELLED: 'STAFF_INVITATION_CANCELLED',
  STAFF_JOINED: 'STAFF_JOINED',
  SHOP_CONTACTS_CHANGED: 'SHOP_CONTACTS_CHANGED',
  DELIVERY_PRICES_CHANGED: 'DELIVERY_PRICES_CHANGED',
  PICKUP_SHOP_CREATED: 'PICKUP_SHOP_CREATED',
  PICKUP_SHOP_CHANGED: 'PICKUP_SHOP_CHANGED',
  PAGE_TITLE_CHANGED: 'PAGE_TITLE_CHANGED',
} as const

export const JOURNAL_FIELD = {
  STATUS: 'STATUS',
  CANCELLATION_REASON: 'CANCELLATION_REASON',
  PAYMENT_STATUS: 'PAYMENT_STATUS',
  NOTE: 'NOTE',
  NAME: 'NAME',
  SLUG: 'SLUG',
  PRICE: 'PRICE',
  OLD_PRICE: 'OLD_PRICE',
  MATERIAL: 'MATERIAL',
  GENDER: 'GENDER',
  COUNTRY: 'COUNTRY',
  RELEASE_YEAR: 'RELEASE_YEAR',
  CATEGORY: 'CATEGORY',
  IS_HIT: 'IS_HIT',
  IS_NEW: 'IS_NEW',
  IS_WITHDRAWN: 'IS_WITHDRAWN',
  DESCRIPTION: 'DESCRIPTION',
  COLORS: 'COLORS',
  PHOTOS: 'PHOTOS',
  STOCK: 'STOCK',
  POSITION: 'POSITION',
  CODE: 'CODE',
  PERCENT: 'PERCENT',
  AMOUNT: 'AMOUNT',
  MINIMUM_SUM: 'MINIMUM_SUM',
  EXPIRES_AT: 'EXPIRES_AT',
  MAX_USES: 'MAX_USES',
  IS_ACTIVE: 'IS_ACTIVE',
  ROLE: 'ROLE',
  EMAIL: 'EMAIL',
  PHONE: 'PHONE',
  COURIER_PRICE: 'COURIER_PRICE',
  FREE_COURIER_FROM: 'FREE_COURIER_FROM',
  ADDRESS: 'ADDRESS',
  OPENING_HOURS: 'OPENING_HOURS',
  IS_OPEN: 'IS_OPEN',
  TITLE: 'TITLE',
  TOPIC: 'TOPIC',
  SUMMARY: 'SUMMARY',
  TEXT: 'TEXT',
  COVER: 'COVER',
} as const

export type JournalSection =
  (typeof JOURNAL_SECTION)[keyof typeof JOURNAL_SECTION]

export type JournalAction = (typeof JOURNAL_ACTION)[keyof typeof JOURNAL_ACTION]

export type JournalField = (typeof JOURNAL_FIELD)[keyof typeof JOURNAL_FIELD]

registerEnumType(JOURNAL_SECTION, {
  name: 'JournalSection',
  description: 'The part of the shop an entry of the journal is about',
})

registerEnumType(JOURNAL_ACTION, {
  name: 'JournalAction',
  description: 'What was done',
  valuesMap: {
    ORDER_STATUS_CHANGED: { description: 'An order moved to another status' },
    ORDER_PAYMENT_CHANGED: {
      description:
        'The money of an order is being returned, is returned or could not be returned',
    },
    ORDER_NOTE_CHANGED: {
      description: 'The note of the staff on an order was saved or removed',
    },
    PRODUCT_CREATED: { description: 'A product was made' },
    PRODUCT_CHANGED: { description: 'The fields of a product were changed' },
    PRODUCT_STOCK_CHANGED: {
      description: 'The stock of sizes of one product was changed',
    },
    INDIVIDUAL_ORDER_STATUS_CHANGED: {
      description: 'A request for an individual order moved to another status',
    },
    INDIVIDUAL_ORDER_NOTE_CHANGED: {
      description:
        'The note of the staff on a request for an individual order was saved or removed',
    },
    INDIVIDUAL_ORDER_DELETED: {
      description: 'A request for an individual order was deleted',
    },
    CONTACT_REQUEST_STATUS_CHANGED: {
      description: 'A message of the contact form moved to another status',
    },
    CONTACT_REQUEST_NOTE_CHANGED: {
      description:
        'The note of the staff on a message of the contact form was saved or removed',
    },
    CONTACT_REQUEST_DELETED: {
      description: 'A message of the contact form was deleted',
    },
    NEWSLETTER_SUBSCRIPTION_DELETED: {
      description: 'A subscriber of the newsletter was deleted',
    },
    REVIEW_STATUS_CHANGED: {
      description: 'A review was published or rejected',
    },
    CATEGORY_CREATED: { description: 'A category was made' },
    CATEGORY_CHANGED: {
      description: 'The name, the address or the place of a category changed',
    },
    CATEGORY_DELETED: { description: 'A category was deleted' },
    ARTICLE_PUBLISHED: {
      description: 'An article of the blog was published or scheduled',
    },
    ARTICLE_WITHDRAWN: { description: 'An article of the blog became a draft' },
    ARTICLE_DELETED: { description: 'An article of the blog was deleted' },
    ARTICLE_CREATED: { description: 'An article of the blog was made' },
    ARTICLE_CHANGED: {
      description: 'The fields of an article of the blog were changed',
    },
    PROMO_CODE_CREATED: { description: 'A promo code was made' },
    PROMO_CODE_CHANGED: {
      description: 'A promo code was changed, switched off or switched on',
    },
    STAFF_ROLE_CHANGED: {
      description: 'The role of an account was changed by an administrator',
    },
    STAFF_INVITED: { description: 'A person was invited to the staff' },
    STAFF_INVITATION_RESENT: {
      description: 'A new link was sent to an invited person',
    },
    STAFF_INVITATION_CANCELLED: {
      description: 'An invitation of the staff was cancelled',
    },
    STAFF_JOINED: {
      description: 'An invited person set a password and joined the staff',
    },
    SHOP_CONTACTS_CHANGED: {
      description: 'The phone or the email of the shop was changed',
    },
    DELIVERY_PRICES_CHANGED: {
      description:
        'The price of the courier or the sum that makes it free was changed',
    },
    PICKUP_SHOP_CREATED: { description: 'A shop for a pickup was made' },
    PICKUP_SHOP_CHANGED: {
      description: 'A shop for a pickup was changed, closed or opened again',
    },
    PAGE_TITLE_CHANGED: {
      description: 'The title or the description of a page was changed',
    },
  },
})

registerEnumType(JOURNAL_FIELD, {
  name: 'JournalField',
  description:
    'What of the order, the product, the request, the review, the category, the article, the promo code, the account, the invitation or the data of the shop changed',
  valuesMap: {
    STATUS: {
      description:
        'The status of an order, as OrderStatus, of a request, as RequestStatus, or of a review, as ReviewStatus',
    },
    CANCELLATION_REASON: {
      description: 'A reason was given; its text stays with the order',
    },
    PAYMENT_STATUS: {
      description: 'The payment status of an order, as PaymentStatus',
    },
    NOTE: {
      description:
        'The note of the staff; its text stays with the order or the request',
    },
    NAME: {
      description: 'The name of a product, of a category or of a pickup shop',
    },
    SLUG: {
      description:
        'The part of the address that names a product, a category or an article',
    },
    PRICE: { description: 'The price of a pair, in whole cents' },
    OLD_PRICE: { description: 'The price before the discount, in whole cents' },
    MATERIAL: { description: 'The material of a pair' },
    GENDER: { description: 'Whom a pair is made for, as ProductGender' },
    COUNTRY: { description: 'The country where a pair is made' },
    RELEASE_YEAR: { description: 'The year a model was released' },
    CATEGORY: { description: 'The name of the category of a product' },
    IS_HIT: { description: 'The mark of a hit' },
    IS_NEW: { description: 'The mark of a new product' },
    IS_WITHDRAWN: {
      description:
        'Whether a product is taken off sale; turns off also when a draft is published',
    },
    DESCRIPTION: {
      description: 'The text about a product or a page; not kept',
    },
    COLORS: { description: 'The colors and their sizes; not kept' },
    PHOTOS: { description: 'The photos and their texts; not kept' },
    STOCK: {
      description: 'How many pairs of one size there are; detail names it',
    },
    POSITION: {
      description: 'The place of a category in the list, counted from one',
    },
    CODE: { description: 'What the buyer types for a promo code' },
    PERCENT: { description: 'The percent a promo code takes off' },
    AMOUNT: { description: 'What a promo code takes off, in whole cents' },
    MINIMUM_SUM: {
      description:
        'The least sum of the items at full price for a promo code, in whole cents',
    },
    EXPIRES_AT: {
      description: 'When a promo code ends, as a date and a time of ISO 8601',
    },
    MAX_USES: { description: 'How many orders may spend a promo code' },
    IS_ACTIVE: { description: 'Whether a promo code is switched on' },
    ROLE: { description: 'The role of an account, as UserRole' },
    EMAIL: {
      description:
        'The email a person of the staff was invited by, or the email of the shop',
    },
    PHONE: { description: 'The phone of the shop' },
    COURIER_PRICE: {
      description: 'The price of the courier, in whole cents',
    },
    FREE_COURIER_FROM: {
      description:
        'The total of the items, after the sale and the promo code, from which the courier is free, in whole cents',
    },
    ADDRESS: { description: 'The street address of a pickup shop' },
    OPENING_HOURS: { description: 'When a pickup shop is open, as a text' },
    IS_OPEN: { description: 'Whether a pickup shop is open' },
    TITLE: {
      description:
        'The title of an article or of a page; null for a page means the text of the site',
    },
    TOPIC: { description: 'The topic of an article, as ArticleTopic' },
    SUMMARY: { description: 'The short text about an article; not kept' },
    TEXT: { description: 'The text of an article; not kept' },
    COVER: { description: 'The cover of an article and its text; not kept' },
  },
})
