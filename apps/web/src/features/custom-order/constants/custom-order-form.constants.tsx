import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { MESSAGE_MAX_LENGTH, NAME_MAX_LENGTH } from '@swoosh/shared'
import { PrivacyNote } from '@/shared/components'
import { checkMessage, checkName, checkReplyEmail } from '@/shared/forms'
import type { IndividualOrderInput } from '@/shared/graphql/generated'

export const CUSTOM_ORDER_FIELDS: FormItem<IndividualOrderInput>[] = [
  {
    type: FIELD_TYPE.TEXT,
    name: 'name',
    label: 'Your name',
    autoComplete: 'name',
    placeholder: 'What is your name?',
    required: true,
    check: checkName,
    messages: {
      REQUIRED: 'Enter your name.',
      TOO_LONG: `A name has up to ${NAME_MAX_LENGTH} characters.`,
    },
  },
  {
    type: FIELD_TYPE.PHONE,
    name: 'phone',
    label: 'Phone number',
    placeholder: 'Digits only',
    required: true,
    messages: { REQUIRED: 'Enter your phone number.' },
  },
  {
    type: FIELD_TYPE.EMAIL,
    name: 'email',
    label: 'Email',
    autoComplete: 'email',
    placeholder: 'Enter your email',
    required: true,
    check: checkReplyEmail,
  },
  {
    type: FIELD_TYPE.TEXTAREA,
    name: 'message',
    label: 'Message',
    placeholder: 'The model, the color and the size',
    check: checkMessage,
    messages: {
      TOO_LONG: `A message has up to ${MESSAGE_MAX_LENGTH} characters.`,
    },
  },
  { type: FIELD_TYPE.SUBMIT, key: 'submit' },
  { type: FIELD_TYPE.CONTENT, key: 'privacy', content: <PrivacyNote /> },
]
