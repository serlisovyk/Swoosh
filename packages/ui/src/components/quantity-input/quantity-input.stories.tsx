import { useState } from 'react'
import preview from '@ui/storybook/preview'
import { CONTROL_SIZE } from '@ui/constants'
import type { QuantityInputProps } from '@ui/types'
import { QuantityInput } from './quantity-input'

function CountingInput(inputProps: QuantityInputProps) {
  const [quantity, setQuantity] = useState(inputProps.value)

  return (
    <QuantityInput
      {...inputProps}
      value={quantity}
      onValueChange={setQuantity}
    />
  )
}

const meta = preview.meta({
  title: 'QuantityInput',
  component: QuantityInput,
  args: { label: 'Quantity', value: 2, onValueChange: () => {} },
  render: (args) => <CountingInput {...args} />,
})

export const Medium = meta.story()

export const Small = meta.story({ args: { size: CONTROL_SIZE.SMALL } })

export const AtMinimum = meta.story({ args: { value: 1 } })

export const AtMaximum = meta.story({ args: { value: 5, max: 5 } })

export const Focused = meta.story({
  play: ({ canvas }) => {
    canvas.getByRole('textbox').focus()
  },
})
