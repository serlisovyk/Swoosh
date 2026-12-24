import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'

export const USER_ROLE = {
  USER: 'USER',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
} as const

export const USER_FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  ['users_email_key', { email: FIELD_ERROR_CODE.TAKEN }],
])

export const ROLES_KEY = 'roles'

export const LAST_ADMIN_MESSAGE = 'The last administrator keeps the role'

export const LAST_ADMIN_ACCOUNT_MESSAGE =
  'The last administrator keeps the account'

export const NAME_WITHOUT_LINK_PATTERN =
  /^(?!.*(\.[a-zA-Z]{2}|\.\p{Ll}{2}|:\/\/))/su
