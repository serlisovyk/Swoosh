export const ROUTES = {
  HOME: '/',
  ORDERS: '/orders',
  ORDER: (id: string) => `/orders/${id}`,
  JOURNAL: '/journal',
  SIGN_IN: '/sign-in',
} as const
