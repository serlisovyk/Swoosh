import preview from '@ui/storybook/preview'
import { PasswordInput } from './password-input'

const meta = preview.meta({
  title: 'PasswordInput',
  component: PasswordInput,
  args: { label: 'Password', placeholder: 'Create a password' },
})

export const Box = meta.story()

export const BoxFilled = meta.story({
  args: { required: true, defaultValue: 'qwerty1235' },
})

export const BoxFocused = meta.story({
  play: ({ canvas }) => {
    canvas.getByLabelText('Password').focus()
  },
})

export const BoxShown = meta.story({
  args: { defaultValue: 'qwerty1235' },
  play: ({ canvas }) => {
    canvas.getByRole('button').click()
  },
})

export const BoxWrong = meta.story({
  args: {
    required: true,
    defaultValue: 'qwe',
    error: 'The password is too short',
  },
})

export const BoxDisabled = meta.story({
  args: { disabled: true, defaultValue: 'qwerty1235' },
})

export const Line = meta.story({
  args: { variant: 'line', placeholder: '' },
})

export const LineFilled = meta.story({
  args: { variant: 'line', defaultValue: 'qwerty1235' },
})

export const LineFocused = meta.story({
  args: { variant: 'line', placeholder: '' },
  play: ({ canvas }) => {
    canvas.getByLabelText('Password').focus()
  },
})

export const LineWrong = meta.story({
  args: {
    variant: 'line',
    placeholder: '',
    defaultValue: 'qwe',
    error: 'The password is too short',
  },
})

export const LineDisabled = meta.story({
  args: { variant: 'line', disabled: true, defaultValue: 'qwerty1235' },
})
