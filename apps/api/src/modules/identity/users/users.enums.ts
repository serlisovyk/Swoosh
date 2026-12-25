import { registerEnumType } from '@nestjs/graphql'

export const USER_ROLE = {
  USER: 'USER',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
} as const

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]

registerEnumType(USER_ROLE, {
  name: 'UserRole',
  description: 'What a user may do',
  valuesMap: {
    USER: { description: 'A customer with an own account' },
    MANAGER: {
      description: 'Also runs orders, requests from the forms and reviews',
    },
    ADMIN: {
      description:
        'All that a manager does, and refunds, the catalog, promo codes, the blog, subscriptions, users and their roles',
    },
  },
})
