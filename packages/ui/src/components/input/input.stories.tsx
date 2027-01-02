import preview from '@ui/storybook/preview'
import { Input } from './input'
import styles from './input.module.css'

const meta = preview.meta({
  title: 'Input',
  component: Input,
  args: { label: 'Email', placeholder: 'Enter your email' },
})

export const Box = meta.story()

export const BoxRequired = meta.story({ args: { required: true } })

export const BoxFilled = meta.story({
  args: { defaultValue: 'jane@example.com' },
})

export const BoxWithHint = meta.story({
  args: { label: 'Sizes', placeholder: '', hint: 'For example: 40, 41, 42.5' },
})

export const Color = meta.story({
  args: { label: 'Shade', type: 'color', defaultValue: '#d8c7a3' },
})

export const BoxFocused = meta.story({
  play: ({ canvas }) => {
    canvas.getByRole('textbox').focus()
  },
})

export const BoxWrong = meta.story({
  args: {
    required: true,
    defaultValue: 'jane@',
    error: 'Enter a correct email',
  },
})

export const BoxDisabled = meta.story({
  args: { disabled: true, defaultValue: 'jane@example.com' },
})

export const Line = meta.story({
  args: { variant: 'line', label: 'Your name', placeholder: '' },
})

export const LineWithPlaceholder = meta.story({
  args: { variant: 'line', label: 'Your name', placeholder: 'Jane Doe' },
})

export const LineRequired = meta.story({
  args: { variant: 'line', label: 'Your name', required: true },
})

export const LineFilled = meta.story({
  args: { variant: 'line', label: 'Your name', defaultValue: 'Jane Doe' },
})

export const LineFocused = meta.story({
  args: { variant: 'line', label: 'Your name', placeholder: '' },
  play: ({ canvas }) => {
    canvas.getByRole('textbox').focus()
  },
})

export const LineWrong = meta.story({
  args: {
    variant: 'line',
    label: 'Your Email',
    placeholder: '',
    defaultValue: 'jane@',
    error: 'Enter a correct email',
  },
})

export const LineDisabled = meta.story({
  args: {
    variant: 'line',
    label: 'Your name',
    defaultValue: 'Jane Doe',
    disabled: true,
  },
})

export const Dark = meta.story({
  args: { variant: 'dark', placeholder: 'Email' },
  decorators: [
    (Story) => (
      <div className={styles.darkBackdrop}>
        <Story />
      </div>
    ),
  ],
})

export const DarkWrong = Dark.extend({
  args: { defaultValue: 'jane@', error: 'Enter a correct email' },
})

export const DarkFilled = Dark.extend({
  args: { defaultValue: 'jane@example.com' },
})

export const DarkFocused = Dark.extend({
  play: ({ canvas }) => {
    canvas.getByRole('textbox').focus()
  },
})

export const DarkDisabled = Dark.extend({
  args: { disabled: true, defaultValue: 'jane@example.com' },
})
