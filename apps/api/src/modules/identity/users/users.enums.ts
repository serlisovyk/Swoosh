import { registerEnumType } from '@nestjs/graphql'

export const USER_ROLE = {
  USER: 'USER',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
} as const

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE]

registerEnumType(USER_ROLE, { name: 'UserRole' })
