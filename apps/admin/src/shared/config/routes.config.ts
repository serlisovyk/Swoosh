export const COPY_SOURCE_PARAM = 'from'

export const ROUTES = {
  HOME: '/',
  ORDERS: '/orders',
  ORDER: (id: string) => `/orders/${id}`,
  PROMO_CODES: '/promo-codes',
  REVIEWS: '/reviews',
  PRODUCTS: '/products',
  NEW_PRODUCT: '/products/new',
  PRODUCT_COPY: (id: string) => `/products/new?${COPY_SOURCE_PARAM}=${id}`,
  PRODUCT: (id: string) => `/products/${id}`,
  CATEGORIES: '/categories',
  BLOG: '/blog',
  STAFF: '/staff',
  JOURNAL: '/journal',
  LEADS: '/leads',
  CUSTOM_ORDERS: '/leads/custom-orders',
  CUSTOM_ORDER: (id: string) => `/leads/custom-orders/${id}`,
  MESSAGES: '/leads/messages',
  MESSAGE: (id: string) => `/leads/messages/${id}`,
  SIGN_IN: '/sign-in',
  ACCEPT_INVITATION: '/accept-invitation',
} as const
