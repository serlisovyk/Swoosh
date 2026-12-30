import preview from '@ui/storybook/preview'
import { PALETTE_FIELDS } from '../../tests/constants'
import type { PaletteValues } from '../../tests/types'
import { Form } from './form'

const meta = preview.meta({
  title: 'Form/List of groups',
  component: Form<PaletteValues>,
  args: {
    fields: PALETTE_FIELDS,
    defaultValues: {
      title: 'Autumn',
      colors: [
        { name: 'Sand', hex: '#d8c7a3' },
        { name: 'Rust', hex: '#a0522d' },
      ],
    },
    submitLabel: 'Send',
    onSubmit: async () => undefined,
  },
})

export const TwoItems = meta.story()

export const LastItemStays = meta.story({
  args: {
    defaultValues: {
      title: 'Autumn',
      colors: [{ name: 'Sand', hex: '#d8c7a3' }],
    },
  },
})

export const Disabled = meta.story({ args: { disabled: true } })

export const Wrong = meta.story({
  args: {
    defaultValues: {
      title: 'Autumn',
      colors: [
        { name: 'Sand', hex: '#d8c7a3' },
        { name: 'sand', hex: '#a0522d' },
      ],
    },
  },
  play: ({ canvas }) => canvas.getByRole('button', { name: 'Send' }).click(),
})
