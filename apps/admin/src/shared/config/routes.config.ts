export const ROUTES = {
  HOME: '/',
  ORDERS: '/orders',
  ORDER: (id: string) => `/orders/${id}`,
  SIGN_IN: '/sign-in',
} as const
