import { toOutcomeText } from '../../utils/role-texts'
import type { RoleOutcome } from '../../types'

export function RoleOutcomeNote(outcome: RoleOutcome) {
  return <p aria-live="polite">{toOutcomeText(outcome)}</p>
}
