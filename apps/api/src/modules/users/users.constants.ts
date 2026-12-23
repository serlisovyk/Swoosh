export const USER_ROLE = {
  USER: 'USER',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
} as const

export const ROLES_KEY = 'roles'

export const LAST_ADMIN_MESSAGE = 'The last administrator keeps the role'

export const LIKE_WILDCARD_PATTERN = /[\\%_]/g

export const NAME_WITHOUT_LINK_PATTERN = /^(?!.*(\.[a-z]{2}|\.рф|:\/\/))/is
