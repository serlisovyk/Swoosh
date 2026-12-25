import preview from '@ui/storybook/preview'
import { Textarea } from './textarea'

const meta = preview.meta({
  title: 'Textarea',
  component: Textarea,
  args: { label: 'Comment', placeholder: 'Your comment' },
})

export const Box = meta.story()

export const BoxFilled = meta.story({
  args: { defaultValue: 'Please call before the delivery.' },
})

export const BoxFocused = meta.story({
  play: ({ canvas }) => {
    canvas.getByRole('textbox').focus()
  },
})

export const BoxWrong = meta.story({
  args: { required: true, error: 'Enter your comment' },
})

export const BoxDisabled = meta.story({ args: { disabled: true } })

export const Line = meta.story({
  args: { variant: 'line', label: 'Your question', placeholder: '' },
})

export const LineFilled = meta.story({
  args: {
    variant: 'line',
    label: 'Your question',
    defaultValue:
      'Is this pair in stock?\nDo you deliver on weekends?\nThank you.',
  },
})

export const LineFocused = meta.story({
  args: { variant: 'line', label: 'Your question', placeholder: '' },
  play: ({ canvas }) => {
    canvas.getByRole('textbox').focus()
  },
})

export const LineWrong = meta.story({
  args: {
    variant: 'line',
    label: 'Your question',
    placeholder: '',
    required: true,
    error: 'Enter your question',
  },
})

export const LineDisabled = meta.story({
  args: {
    variant: 'line',
    label: 'Your question',
    placeholder: '',
    disabled: true,
  },
})
