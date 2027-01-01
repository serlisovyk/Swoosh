import { SEARCH_TEXT_MIN_LENGTH } from '@swoosh/shared'
import { ROUTES } from '@/shared/config'
import type { SearchSection, SearchViewer } from '../types'

export const SEARCH_LABEL = 'Search'

export const SEARCH_FIELD_LABEL = 'Search for'

export const SEARCHING_MESSAGE = 'Searching…'

export const SKELETON_KEYS = ['first', 'second', 'third', 'fourth']

export const SEARCH_VIEWER = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  GUEST: 'GUEST',
} as const

export const PLACEHOLDERS: Record<SearchViewer, string> = {
  [SEARCH_VIEWER.ADMIN]:
    'Order number, customer, name, email, phone or product',
  [SEARCH_VIEWER.MANAGER]: 'Order number, name, email or phone',
  [SEARCH_VIEWER.GUEST]: 'Order number or product name',
}

export const HINTS: Record<SearchViewer, string> = {
  [SEARCH_VIEWER.ADMIN]: `Type at least ${SEARCH_TEXT_MIN_LENGTH} characters. Orders, customers, requests, messages and products are searched.`,
  [SEARCH_VIEWER.MANAGER]: `Type at least ${SEARCH_TEXT_MIN_LENGTH} characters. Orders, requests and messages are searched.`,
  [SEARCH_VIEWER.GUEST]: `Type at least ${SEARCH_TEXT_MIN_LENGTH} characters. Orders are found by their number, products by name.`,
}

export const SEARCH_SECTIONS = {
  ORDERS: {
    key: 'orders',
    heading: 'Orders',
    allNoun: 'orders',
    listPath: ROUTES.ORDERS,
  },
  CUSTOMERS: {
    key: 'customers',
    heading: 'Customers',
    allNoun: 'customers',
    listPath: ROUTES.CUSTOMERS,
  },
  CUSTOM_ORDERS: {
    key: 'custom-orders',
    heading: 'Custom orders',
    allNoun: 'custom orders',
    listPath: ROUTES.CUSTOM_ORDERS,
  },
  MESSAGES: {
    key: 'messages',
    heading: 'Messages',
    allNoun: 'messages',
    listPath: ROUTES.MESSAGES,
  },
  PRODUCTS: {
    key: 'products',
    heading: 'Products',
    allNoun: 'products',
    listPath: ROUTES.PRODUCTS,
  },
} satisfies Record<string, SearchSection>
