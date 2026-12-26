import { FIELD_TYPE, type FormItem } from '@swoosh/forms'
import { MESSAGE_MAX_LENGTH, NAME_MAX_LENGTH } from '@swoosh/shared'
import { PrivacyNote } from '@/shared/components'
import { checkMessage, checkName, checkReplyEmail } from '@/shared/forms'
import type { ContactRequestInput } from '@/shared/graphql/generated'
import styles from '../styles/contact-form.module.css'

export const CONTACT_FIELDS: FormItem<ContactRequestInput>[] = [
  {
    type: FIELD_TYPE.GROUP,
    key: 'sender',
    className: styles.sender,
    fields: [
      {
        type: FIELD_TYPE.TEXT,
        name: 'name',
        label: 'Your name',
        variant: 'line',
        autoComplete: 'name',
        required: true,
        check: checkName,
        messages: {
          REQUIRED: 'Enter your name.',
          TOO_LONG: `A name has up to ${NAME_MAX_LENGTH} characters.`,
        },
      },
      {
        type: FIELD_TYPE.EMAIL,
        name: 'email',
        label: 'Your email',
        variant: 'line',
        autoComplete: 'email',
        required: true,
        check: checkReplyEmail,
      },
    ],
  },
  {
    type: FIELD_TYPE.TEXTAREA,
    name: 'message',
    label: 'Your message',
    variant: 'line',
    required: true,
    check: checkMessage,
    messages: {
      REQUIRED: 'Enter your message.',
      TOO_LONG: `A message has up to ${MESSAGE_MAX_LENGTH} characters.`,
    },
  },
  { type: FIELD_TYPE.SUBMIT, key: 'submit' },
  { type: FIELD_TYPE.CONTENT, key: 'privacy', content: <PrivacyNote /> },
]
