import preview from '@ui/storybook/preview'
import { Heading } from './heading'

const meta = preview.meta({
  title: 'Heading',
  component: Heading,
  args: { level: 1, children: 'Delivery and payment' },
})

export const Level1 = meta.story()

export const Level2 = meta.story({ args: { level: 2, children: 'Delivery' } })

export const Level3 = meta.story({
  args: { level: 3, children: 'Custom order' },
})

export const Uppercase = meta.story({
  args: { isUppercase: true, children: 'Page not found' },
})
