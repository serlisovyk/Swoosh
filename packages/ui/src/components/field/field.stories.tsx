import preview from '@ui/storybook/preview'
import { Field } from './field'

const meta = preview.meta({
  title: 'Field',
  component: Field,
  args: {
    inputId: 'email',
    label: 'Email',
    children: <input id="email" />,
  },
})

export const Plain = meta.story()

export const Required = meta.story({ args: { isRequired: true } })

export const Wrong = meta.story({
  args: { isRequired: true, error: 'Enter a correct email' },
})
