import { FIELD_ERROR_CODE, type FieldErrors } from '@swoosh/shared'
import { USER_ROLE } from './users.enums'

export const ROLES_KEY = 'roles'

export const ROLE_COUNT = Object.keys(USER_ROLE).length

export const NAME_WITHOUT_LINK_PATTERN =
  /^(?!.*(\.[a-zA-Z]{2}|\.\p{Ll}{2}|:\/\/))/su

export const USER_FIELDS_BY_CONSTRAINT = new Map<string, FieldErrors>([
  ['users_email_key', { email: FIELD_ERROR_CODE.TAKEN }],
])
