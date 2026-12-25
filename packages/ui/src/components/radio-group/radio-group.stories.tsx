import preview from '@ui/storybook/preview'
import { preventDefault } from '@ui/utils'
import { RadioGroup } from './radio-group'

const shops = [
  { value: 'central', label: 'Central Street' },
  { value: 'harbor', label: 'Harbor Square' },
]

const delivery = [
  {
    value: 'pickup',
    label: 'Pickup from a shop',
    content: (
      <RadioGroup
        label="Shop"
        isLabelHidden
        name="shop"
        options={shops}
        required
      />
    ),
  },
  { value: 'courier', label: 'Courier' },
]

const meta = preview.meta({
  title: 'RadioGroup',
  component: RadioGroup,
  args: { label: 'Delivery', name: 'delivery', options: delivery },
})

export const Empty = meta.story()

export const Chosen = meta.story({ args: { defaultValue: 'pickup' } })

export const Wrong = meta.story({
  args: { required: true, error: 'Choose how to get the order' },
})

export const Disabled = meta.story({
  args: { defaultValue: 'pickup', disabled: true },
})

export const Focused = meta.story({
  args: { defaultValue: 'courier' },
  play: ({ canvas }) => {
    canvas.getByRole('radio', { name: 'Courier' }).focus()
  },
})

export const RequiredInForm = meta.story({
  args: { defaultValue: 'pickup', required: true },
  render: (args) => (
    <form onSubmit={preventDefault}>
      <RadioGroup {...args} />
      <button type="submit">Send</button>
    </form>
  ),
})
