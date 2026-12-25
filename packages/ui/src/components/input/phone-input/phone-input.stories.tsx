import preview from '@ui/storybook/preview'
import { PhoneInput } from './phone-input'

const meta = preview.meta({
  title: 'PhoneInput',
  component: PhoneInput,
  args: { label: 'Phone number', placeholder: '1 202 555 0123' },
})

export const Box = meta.story()

export const BoxFilled = meta.story({
  args: { required: true, defaultValue: '+1 (202) 555-0123' },
})

export const BoxWrong = meta.story({
  args: {
    required: true,
    defaultValue: '1.202',
    error: 'Enter a phone number',
  },
})

export const BoxDisabled = meta.story({
  args: { disabled: true, defaultValue: '12025550123' },
})

export const Line = meta.story({
  args: { variant: 'line', placeholder: '' },
})

export const LineFilled = meta.story({
  args: { variant: 'line', defaultValue: '12025550123' },
})

export const LineWrong = meta.story({
  args: {
    variant: 'line',
    placeholder: '',
    defaultValue: '1.202',
    error: 'Enter a phone number',
  },
})

export const LineDisabled = meta.story({
  args: { variant: 'line', disabled: true, defaultValue: '12025550123' },
})
