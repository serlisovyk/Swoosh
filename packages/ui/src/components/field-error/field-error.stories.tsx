import preview from '@ui/storybook/preview'
import { FieldError } from './field-error'

const meta = preview.meta({
  title: 'FieldError',
  component: FieldError,
  args: { inputId: 'email', children: 'Enter a correct email' },
})

export const Plain = meta.story()
