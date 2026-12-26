import { ROUTES } from '@/shared/config'

export const INFORMATION_LINKS = [
  { label: 'About us', href: ROUTES.ABOUT },
  { label: 'Blog', href: ROUTES.BLOG },
  { label: 'Delivery', href: ROUTES.DELIVERY },
  { label: 'Payment', href: ROUTES.PAYMENT },
  { label: 'Contacts', href: ROUTES.CONTACTS },
]

export const SIGN_IN_LINK = {
  LABEL: 'Sign in / Register',
  HREF: ROUTES.SIGN_IN,
} as const

export const ALL_PRODUCTS_LINK = { label: 'All products', href: ROUTES.CATALOG }

export const SALE_LINK = { label: 'Sale', href: ROUTES.SALE }

export const MENU_COLLECTION_LINKS = [
  { label: 'New', href: ROUTES.NEW },
  { label: 'Hits', href: ROUTES.HITS },
]

export const DROPDOWN_COLLECTION_LINKS = [...MENU_COLLECTION_LINKS, SALE_LINK]

export const CATALOG_SECTION_LINKS = [
  { label: "Men's", href: ROUTES.MEN },
  { label: "Women's", href: ROUTES.WOMEN },
  { label: "Kids'", href: ROUTES.KIDS },
  SALE_LINK,
]

export const HEADER_PAGE_LINKS = [
  ...INFORMATION_LINKS,
  { label: 'Custom order', href: ROUTES.CUSTOM_ORDER },
]

export const MENU_PAGE_LINKS = [
  ...HEADER_PAGE_LINKS,
  { label: SIGN_IN_LINK.LABEL, href: SIGN_IN_LINK.HREF },
]

export const FOOTER_COLUMNS = [
  { id: 'information', title: 'Information', links: INFORMATION_LINKS },
  {
    id: 'products',
    title: 'Products',
    links: [
      { label: 'Catalog', href: ROUTES.CATALOG },
      ...CATALOG_SECTION_LINKS,
    ],
  },
  {
    id: 'store',
    title: 'Store',
    links: [
      { label: 'Account', href: ROUTES.ACCOUNT },
      { label: 'Favorites', href: ROUTES.FAVORITES },
      { label: 'Cart', href: ROUTES.CART },
    ],
  },
]
