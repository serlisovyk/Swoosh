import preview from '@ui/storybook/preview'
import { Badge } from './badge'

const meta = preview.meta({
  title: 'Badge',
  component: Badge,
  args: { variant: 'black', children: 'New' },
})

export const Black = meta.story()

export const Blue = meta.story({ args: { variant: 'blue', children: 'Hit' } })

export const Purple = meta.story({
  args: { variant: 'purple', children: 'Sale' },
})

export const Orange = meta.story({
  args: { variant: 'orange', children: '-20%' },
})

export const Frost = meta.story({
  args: { variant: 'frost', children: 'Tips' },
})

export const BlueOutline = meta.story({
  args: { variant: 'blueOutline', children: 'Sent' },
})

export const OrangeOutline = meta.story({
  args: { variant: 'orangeOutline', children: 'Processing' },
})

export const GreenOutline = meta.story({
  args: { variant: 'greenOutline', children: 'Completed' },
})

export const RedOutline = meta.story({
  args: { variant: 'redOutline', children: 'Cancelled' },
})
