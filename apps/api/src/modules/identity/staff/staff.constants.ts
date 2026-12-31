import { FIELD_ERROR_CODE } from '@swoosh/shared'
import { USER_ROLE } from '@/modules/identity/users'
import { days, toSeconds } from '@/shared/utils'

export const INVITATION_NOT_FOUND_MESSAGE = 'No such invitation'

export const INVITATION_LIFETIME_SECONDS = toSeconds(days(3))

export const STAFF_ROLES = [USER_ROLE.MANAGER, USER_ROLE.ADMIN]

export const DEAD_INVITATION = { token: FIELD_ERROR_CODE.INVALID }
