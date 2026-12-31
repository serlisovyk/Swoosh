import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { Button } from '@swoosh/ui'
import type { UserRole } from '@/shared/graphql/generated'
import { checkName } from '@/shared/validation'
import {
  INVITE_EMAIL_MESSAGES,
  INVITE_NAME_MESSAGES,
  INVITE_ROLE_OPTIONS,
} from '../../constants'
import type { InviteFieldsParts, InviteValues } from '../../types'

export function createInviteFields({
  takenEmail,
  isSearching,
  onChangeRole,
}: InviteFieldsParts): FormItem<InviteValues>[] {
  function renderTakenAction(email: string, role: UserRole) {
    if (email !== takenEmail) return

    return (
      <Button
        variant="outline"
        isLoading={isSearching}
        onClick={() => void onChangeRole(email, role)}
      >
        Change its role
      </Button>
    )
  }

  return [
    {
      type: FIELD_TYPE.TEXT,
      name: 'name',
      label: 'Name',
      autoComplete: 'off',
      required: true,
      check: checkName,
      messages: INVITE_NAME_MESSAGES,
    },
    {
      type: FIELD_TYPE.EMAIL,
      name: 'email',
      label: 'Email',
      autoComplete: 'off',
      required: true,
      messages: INVITE_EMAIL_MESSAGES,
    },
    {
      type: FIELD_TYPE.CONTENT,
      key: 'taken',
      content: ({ email = '', role = INVITE_ROLE_OPTIONS[0].value }) =>
        renderTakenAction(email, role),
    },
    {
      type: FIELD_TYPE.RADIO,
      name: 'role',
      label: 'Role',
      options: INVITE_ROLE_OPTIONS,
    },
  ]
}
