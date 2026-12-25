import preview from '@ui/storybook/preview'
import { RangeSlider } from './range-slider'

const meta = preview.meta({
  title: 'RangeSlider',
  component: RangeSlider,
  args: {
    label: 'Price',
    min: 0,
    max: 500,
    formatValue: (value: number) => `$${value}`,
  },
})

export const Whole = meta.story()

export const Narrowed = meta.story({
  args: { defaultValue: { from: 129, to: 350 } },
})

export const Stepped = meta.story({ args: { step: 50 } })

export const BothAtStart = meta.story({
  args: { defaultValue: { from: 0, to: 0 } },
})

export const BothInTheMiddle = meta.story({
  args: { defaultValue: { from: 250, to: 250 } },
})

export const BothAtEnd = meta.story({
  args: { defaultValue: { from: 500, to: 500 } },
})

export const OneValue = meta.story({ args: { min: 129, max: 129 } })

export const Focused = meta.story({
  args: { defaultValue: { from: 129, to: 350 } },
  play: ({ canvas }) => {
    canvas.getByRole('slider', { name: 'Price: lower handle' }).focus()
  },
})
