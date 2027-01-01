import { ROUTES } from '@/shared/config'

const INFORMATION_LINKS = [
  { label: 'About us', href: ROUTES.ABOUT },
  { label: 'Blog', href: ROUTES.BLOG },
  { label: 'Delivery', href: ROUTES.DELIVERY },
  { label: 'Payment', href: ROUTES.PAYMENT },
  { label: 'Contacts', href: ROUTES.CONTACTS },
]

export const SIGN_IN_LINK = {
  label: 'Sign in / Register',
  href: ROUTES.SIGN_IN,
}

export const ACCOUNT_LINK = { label: 'Account', href: ROUTES.ACCOUNT }

export const ALL_PRODUCTS_LINK = { label: 'All products', href: ROUTES.CATALOG }

const SALE_LINK = { label: 'Sale', href: ROUTES.SALE }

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
      ACCOUNT_LINK,
      { label: 'Favorites', href: ROUTES.FAVORITES },
      { label: 'Cart', href: ROUTES.CART },
    ],
  },
]

export const CATEGORIES_SECTION = { id: 'categories', title: 'Categories' }
