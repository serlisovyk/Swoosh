export const USER_ROLE = {
  USER: 'USER',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
} as const

export const ROLES_KEY = 'roles'

export const NAME_WITHOUT_LINK_PATTERN = /^(?!.*(\.[a-z]{2}|\.рф|:\/\/))/is
