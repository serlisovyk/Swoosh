import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { RoleOutcomeNote } from '../../components/role-outcome-note'
import { ROLE_OPTIONS } from '../../constants'
import type { RoleFieldsParts, RoleValues } from '../../types'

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
        role && <RoleOutcomeNote name={name} role={role} isOwn={isOwn} />,
    },
  ]
}
