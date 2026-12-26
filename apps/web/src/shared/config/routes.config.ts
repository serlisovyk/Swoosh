export const ROUTES = {
  HOME: '/',
  CATALOG: '/catalog',
  MEN: '/catalog/men',
  WOMEN: '/catalog/women',
  KIDS: '/catalog/kids',
  SALE: '/catalog/sale',
  NEW: '/catalog/new',
  HITS: '/catalog/hits',
  CATEGORY: (slug: string) => `/catalog?category=${slug}`,
  PRODUCT: (slug: string) => `/products/${slug}`,
  SEARCH: '/search',
  SIGN_IN: '/sign-in',
  ACCOUNT: '/account',
  FAVORITES: '/favorites',
  CART: '/cart',
  ABOUT: '/about',
  BLOG: '/blog',
  DELIVERY: '/delivery',
  PAYMENT: '/delivery#payment',
  CONTACTS: '/contacts',
  CUSTOM_ORDER: '/custom-order',
  PRIVACY: '/privacy',
} as const

export const ROUTE_PATTERNS = {
  CATALOG: ROUTES.CATALOG,
  CATALOG_SECTION: `${ROUTES.CATALOG}/[section]`,
} as const
