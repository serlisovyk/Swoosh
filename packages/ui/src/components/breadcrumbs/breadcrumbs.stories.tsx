import preview from '@ui/storybook/preview'
import { Breadcrumbs } from './breadcrumbs'

const meta = preview.meta({
  title: 'Breadcrumbs',
  component: Breadcrumbs,
  args: {
    links: [{ label: 'Swoosh Store', href: '#home' }],
    current: 'Page not found',
  },
})

export const OneLevel = meta.story()

export const TwoLevels = meta.story({
  args: {
    links: [
      { label: 'Swoosh Store', href: '#home' },
      { label: 'Catalog', href: '#catalog' },
    ],
    current: 'Running shoes',
  },
})

export const ThreeLevels = meta.story({
  args: {
    links: [
      { label: 'Swoosh Store', href: '#home' },
      { label: 'Catalog', href: '#catalog' },
      { label: 'Skateboarding', href: '#category' },
    ],
    current: 'Meadow Pace',
  },
})

export const LongNames = meta.story({
  args: {
    links: [
      { label: 'Swoosh Store', href: '#home' },
      { label: 'Shoes for long distance running', href: '#catalog' },
    ],
    current:
      'Running shoes with a very long name that does not fit into one row of a phone',
  },
})
