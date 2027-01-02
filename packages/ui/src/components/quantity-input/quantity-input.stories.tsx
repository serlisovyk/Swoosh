import preview from '@ui/storybook/preview'
import { preventDefault } from '@ui/utils'
import { CONTROL_SIZE } from '@ui/constants'
import { QuantityInput } from './quantity-input'

const meta = preview.meta({
  title: 'QuantityInput',
  component: QuantityInput,
  args: { label: 'Quantity' },
})

export const Medium = meta.story({ args: { defaultValue: 2 } })

export const Small = meta.story({
  args: { defaultValue: 2, size: CONTROL_SIZE.SMALL },
})

export const AtMinimum = meta.story({ args: { defaultValue: 1 } })

export const AtMaximum = meta.story({ args: { defaultValue: 5, max: 5 } })

export const Wrong = meta.story({
  args: { defaultValue: 4, max: 2, error: 'Only 2 left' },
})

export const Disabled = meta.story({ args: { disabled: true } })

export const Focused = meta.story({
  play: ({ canvas }) => {
    canvas.getByRole('textbox').focus()
  },
})

export const InForm = meta.story({
  args: { name: 'quantity', max: 5 },
  render: (args) => (
    <form onSubmit={preventDefault}>
      <QuantityInput {...args} />
      <button type="submit">Send</button>
    </form>
  ),
})
