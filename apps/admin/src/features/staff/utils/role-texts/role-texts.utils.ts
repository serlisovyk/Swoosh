import { UserRole } from '@/shared/graphql/generated'
import {
  DONE_TEXTS,
  LAST_ADMIN_MESSAGE,
  OUTCOME_TEXTS,
  OWN_OUTCOME_TEXTS,
  UNCONFIRMED_EMAIL_MESSAGE,
} from '../../constants'
import type { RoleOutcome } from '../../types'

export function toOutcomeText({ name, role, isOwn }: RoleOutcome): string {
  const ownText = isOwn ? OWN_OUTCOME_TEXTS[role] : undefined

  return ownText ?? `${name} ${OUTCOME_TEXTS[role]}`
}

export function toDoneText(name: string, role: UserRole): string {
  return `${name} ${DONE_TEXTS[role]}`
}

export function toConflictText(currentRole: UserRole): string {
  if (currentRole === UserRole.USER) return UNCONFIRMED_EMAIL_MESSAGE

  return LAST_ADMIN_MESSAGE
}
