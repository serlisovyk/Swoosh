import preview from '@ui/storybook/preview'
import type { StoryValues } from '../../tests/types'
import type { FormItem } from '../../types'
import { Form } from './form'

const TEST_SITE_KEY = '1x00000000000000000000AA'

const fields: FormItem<StoryValues>[] = [
  { type: 'text', name: 'name', label: 'Name', placeholder: 'Your full name' },
  { type: 'email', name: 'email', label: 'Email', required: true },
  { type: 'password', name: 'password', label: 'Password', required: true },
  { type: 'phone', name: 'phone', label: 'Phone', placeholder: 'Digits only' },
  { type: 'content', key: 'note', content: <a href="#note">A link</a> },
  { type: 'textarea', name: 'comment', label: 'Comment', rows: 3 },
  {
    type: 'radio',
    name: 'delivery',
    label: 'Delivery',
    required: true,
    options: [
      { value: 'pickup', label: 'Pickup from a shop' },
      { value: 'courier', label: 'Courier' },
    ],
    messages: { REQUIRED: 'Choose a delivery.' },
  },
  {
    type: 'checkbox',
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
      fields={fields.filter(({ type }) => type !== 'password')}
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
