export const USER_ROLE = {
  USER: 'USER',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
} as const

export const ROLES_KEY = 'roles'

export const LAST_ADMIN_MESSAGE = 'The last administrator keeps the role'

export const LAST_ADMIN_ACCOUNT_MESSAGE =
  'The last administrator keeps the account'

export const NAME_WITHOUT_LINK_PATTERN =
  /^(?!.*(\.[a-zA-Z]{2}|\.\p{Ll}{2}|:\/\/))/su
