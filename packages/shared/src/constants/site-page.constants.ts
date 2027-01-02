import { SHOP_DESCRIPTION, SHOP_NAME } from './shop.constants'

export const SITE_PAGE = {
  HOME: 'HOME',
  CATALOG: 'CATALOG',
  BLOG: 'BLOG',
  ABOUT: 'ABOUT',
  DELIVERY: 'DELIVERY',
  CONTACTS: 'CONTACTS',
  CUSTOM_ORDER: 'CUSTOM_ORDER',
  PRIVACY: 'PRIVACY',
} as const

export const SITE_PAGE_TEXTS = {
  [SITE_PAGE.HOME]: {
    title: 'Original sneakers online',
    description: SHOP_DESCRIPTION,
  },
  [SITE_PAGE.CATALOG]: {
    title: 'Catalog',
    description:
      'Catalog: original sneakers, by courier or free to pick up in one of our shops.',
  },
  [SITE_PAGE.BLOG]: {
    title: 'Blog',
    description: 'News, articles, tips and reviews about sneakers.',
  },
  [SITE_PAGE.ABOUT]: {
    title: 'About us',
    description:
      'Who we are: an online shop of original sneakers, with delivery by courier and free pickup in our shops.',
  },
  [SITE_PAGE.DELIVERY]: {
    title: 'Delivery and payment',
    description:
      'How to get your order and how to pay for it: by courier or free pickup, by card or on receipt.',
  },
  [SITE_PAGE.CONTACTS]: {
    title: 'Contacts',
    description: `The phone, the email and the shops of ${SHOP_NAME}, and a form for your question.`,
  },
  [SITE_PAGE.CUSTOM_ORDER]: {
    title: 'Custom order',
    description:
      'Ask for a pair that our catalog does not have, and we will try to get it for you.',
  },
  [SITE_PAGE.PRIVACY]: {
    title: 'Privacy policy',
    description:
      'What data the shop collects, what it is used for, who receives it and how long it is kept.',
  },
} as const
