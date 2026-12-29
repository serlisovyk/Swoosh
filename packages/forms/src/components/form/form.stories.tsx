import preview from '@ui/storybook/preview'
import { FIELD_TYPE } from '../../constants'
import type { StoryValues } from '../../tests/types'
import type { FormItem } from '../../types'
import { Form } from './form'

const TEST_SITE_KEY = '1x00000000000000000000AA'

const fields: FormItem<StoryValues>[] = [
  {
    type: FIELD_TYPE.TEXT,
    name: 'name',
    label: 'Name',
    placeholder: 'Your full name',
  },
  { type: FIELD_TYPE.EMAIL, name: 'email', label: 'Email', required: true },
  {
    type: FIELD_TYPE.PASSWORD,
    name: 'password',
    label: 'Password',
    required: true,
  },
  {
    type: FIELD_TYPE.PHONE,
    name: 'phone',
    label: 'Phone',
    placeholder: 'Digits only',
  },
  {
    type: FIELD_TYPE.CONTENT,
    key: 'note',
    content: <a href="#note">A link</a>,
  },
  { type: FIELD_TYPE.TEXTAREA, name: 'comment', label: 'Comment', rows: 3 },
  {
    type: FIELD_TYPE.RADIO,
    name: 'delivery',
    label: 'Delivery',
    required: true,
    options: [
      {
        value: 'pickup',
        label: 'Pickup from a shop',
        field: {
          type: FIELD_TYPE.RADIO,
          name: 'shop',
          label: 'Shop',
          isLabelHidden: true,
          options: [
            { value: 'central', label: 'Central Street' },
            { value: 'harbor', label: 'Harbor Square' },
          ],
        },
      },
      { value: 'courier', label: 'Courier' },
    ],
    messages: { REQUIRED: 'Choose a delivery.' },
  },
  {
    type: FIELD_TYPE.CONTENT,
    key: 'chosen',
    content: ({ delivery }) => <p>Chosen: {delivery ?? 'nothing'}</p>,
  },
  {
    type: FIELD_TYPE.CHECKBOX,
    name: 'consent',
    label: (
      <>
        I accept the <a href="#privacy">privacy policy</a>
      </>
    ),
    required: true,
  },
]

function send() {
  return Promise.resolve(undefined)
}

const meta = preview.meta({
  title: 'Form',
  render: () => (
    <Form
      fields={fields}
      submitLabel="Send"
      submitIcon="arrow-right"
      onSubmit={send}
    />
  ),
})

export const EveryField = meta.story()

export const WithErrors = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
  },
})

export const Refused = meta.story({
  render: () => (
    <Form
      fields={fields.filter(({ type }) => type !== FIELD_TYPE.PASSWORD)}
      defaultValues={{
        email: 'jane@example.com',
        delivery: 'pickup',
        consent: true,
      }}
      submitLabel="Send"
      onSubmit={() =>
        Promise.resolve({
          message: 'Check the form.',
          fields: { email: 'TAKEN' },
        })
      }
    />
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }))
  },
})

export const WithCaptcha = meta.story({
  render: () => (
    <Form
      fields={fields}
      captchaSiteKey={TEST_SITE_KEY}
      submitLabel="Send"
      onSubmit={send}
    />
  ),
})

const layoutFields: FormItem<StoryValues>[] = [
  {
    type: FIELD_TYPE.GROUP,
    key: 'contacts',
    'aria-label': 'Contacts',
    fields: [
      {
        type: FIELD_TYPE.TEXT,
        name: 'name',
        label: 'Your name',
        variant: 'line',
      },
      {
        type: FIELD_TYPE.TEXTAREA,
        name: 'comment',
        label: 'Comment',
        variant: 'line',
      },
      {
        type: FIELD_TYPE.CHECKBOX,
        name: 'consent',
        label: 'Create an account',
      },
      {
        type: FIELD_TYPE.PASSWORD,
        name: 'password',
        label: 'Password',
        required: true,
        visibleWhen: ({ consent }) => Boolean(consent),
      },
      { type: FIELD_TYPE.SUBMIT, key: 'submit' },
    ],
  },
  { type: FIELD_TYPE.CONTENT, key: 'note', content: <p>Under the button</p> },
]

export const GroupsAndLines = meta.story({
  render: () => (
    <Form
      fields={layoutFields}
      submitLabel="Send"
      submitVariant="outline"
      onSubmit={send}
    />
  ),
})

const followingFields: FormItem<StoryValues>[] = [
  { type: FIELD_TYPE.TEXT, name: 'name', label: 'Name' },
  {
    type: FIELD_TYPE.TEXT,
    name: 'comment',
    label: 'Follows the name until you edit it',
    follows: { name: 'name', toValue: (name) => name.toUpperCase() },
  },
]

export const FollowingField = meta.story({
  render: () => (
    <Form fields={followingFields} submitLabel="Send" onSubmit={send} />
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByLabelText('Name'), 'Jane')
  },
})
