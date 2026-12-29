export const ROUTES = {
  HOME: '/',
  ORDERS: '/orders',
  ORDER: (id: string) => `/orders/${id}`,
  REVIEWS: '/reviews',
  CATEGORIES: '/categories',
  JOURNAL: '/journal',
  LEADS: '/leads',
  CUSTOM_ORDERS: '/leads/custom-orders',
  CUSTOM_ORDER: (id: string) => `/leads/custom-orders/${id}`,
  MESSAGES: '/leads/messages',
  MESSAGE: (id: string) => `/leads/messages/${id}`,
  SIGN_IN: '/sign-in',
} as const
