import { FULL_PRICE, PICKUP_ORDER } from './orders.constants'

export const EMAIL = 'jane@example.com'

export const ADMIN_EMAIL = 'admin@example.com'

export const PASSWORD = 'secret123'

export const INPUT = { currentPassword: PASSWORD }

export const ORDER = { ...PICKUP_ORDER, expectedTotal: FULL_PRICE }

export const DELETED = { data: { deleteAccount: true } }
