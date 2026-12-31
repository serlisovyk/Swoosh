import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { ROLE_OPTIONS } from '../../constants'
import type { RoleFieldsParts, RoleValues } from '../../types'
import { toOutcomeText } from '../role-texts'

export function createRoleFields({
  name,
  isOwn,
}: RoleFieldsParts): FormItem<RoleValues>[] {
  return [
    {
      type: FIELD_TYPE.RADIO,
      name: 'role',
      label: 'Role',
      options: ROLE_OPTIONS,
    },
    {
      type: FIELD_TYPE.CONTENT,
      key: 'outcome',
      content: ({ role }) =>
        role && (
          <p aria-live="polite">{toOutcomeText({ name, role, isOwn })}</p>
        ),
    },
  ]
}
