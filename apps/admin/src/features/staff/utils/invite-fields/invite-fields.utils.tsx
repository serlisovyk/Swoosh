import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { checkName } from '@/shared/validation'
import { TakenAccountAction } from '../../components/taken-account-action'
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
      content: ({ email = '', role = INVITE_ROLE_OPTIONS[0].value }) => (
        <TakenAccountAction
          email={email}
          role={role}
          takenEmail={takenEmail}
          isSearching={isSearching}
          onChangeRole={onChangeRole}
        />
      ),
    },
    {
      type: FIELD_TYPE.RADIO,
      name: 'role',
      label: 'Role',
      options: INVITE_ROLE_OPTIONS,
    },
  ]
}
