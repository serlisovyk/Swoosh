import { NAME_MAX_LENGTH } from '@swoosh/shared'
import { ROLE_LABELS } from '@/shared/constants'
import { UserRole } from '@/shared/graphql/generated'
import type { InviteRoleOption } from '../types'

export const LAST_ADMIN_MESSAGE =
  'The last administrator keeps the role. Make someone else an administrator first.'

export const UNCONFIRMED_EMAIL_MESSAGE =
  'This person has not confirmed the email yet, so the role can not be given.'

export const GONE_ACCOUNT_MESSAGE =
  'This account is gone. Send the invitation again.'

export const GONE_INVITATION_MESSAGE = 'This invitation is no longer waiting'

export const INVITE_BUTTON_ID = 'staff-invite'

export const STAFF_RESULTS_ID = 'staff-results'

export const ENDED_INVITATION_TEXT = 'The link has ended'

export const STAFF_PAGE_SIZE = 20

export const INVITATIONS_SHOWN = 100

export const ACCOUNTS_SEARCHED = 100

export const INVITATION_DAY_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
})

export const INVITATION_TIME_FORMAT = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
})

export const ROLE_OPTIONS = [
  { value: UserRole.ADMIN, label: ROLE_LABELS[UserRole.ADMIN] },
  { value: UserRole.MANAGER, label: ROLE_LABELS[UserRole.MANAGER] },
  { value: UserRole.USER, label: 'No access' },
]

export const OUTCOME_TEXTS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'will see and change everything, this section included.',
  [UserRole.MANAGER]: 'will see orders, requests and reviews.',
  [UserRole.USER]:
    "loses access to the panel at once. The account stays as a buyer's, with its orders.",
}

export const OWN_OUTCOME_TEXTS: Partial<Record<UserRole, string>> = {
  [UserRole.MANAGER]: 'You will lose access to this section at once.',
  [UserRole.USER]: 'You will lose access to the panel at once.',
}

export const DONE_TEXTS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'is an administrator now',
  [UserRole.MANAGER]: 'is a manager now',
  [UserRole.USER]: 'has no access now',
}

export const INVITE_ROLE_OPTIONS = [
  { value: UserRole.MANAGER, label: ROLE_LABELS[UserRole.MANAGER] },
  { value: UserRole.ADMIN, label: ROLE_LABELS[UserRole.ADMIN] },
] as const satisfies InviteRoleOption[]

export const NEW_INVITATION = {
  name: '',
  email: '',
  role: UserRole.MANAGER,
}

export const INVITE_NAME_MESSAGES = {
  REQUIRED: 'Enter a name.',
  TOO_LONG: `A name has up to ${NAME_MAX_LENGTH} characters.`,
  INVALID: 'A name can not hold a web address.',
}

export const INVITE_EMAIL_MESSAGES = {
  REQUIRED: 'Enter an email.',
  TAKEN: 'This email has an account already.',
  INVITED:
    'This email is invited already. Send the invitation again from the list.',
}
