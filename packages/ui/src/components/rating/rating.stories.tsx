import preview from '@ui/storybook/preview'
import { Rating } from './rating'

const meta = preview.meta({
  title: 'Rating',
  component: Rating,
  args: { value: 4.3 },
})

export const Fraction = meta.story()

export const Whole = meta.story({ args: { value: 4 } })

export const Nothing = meta.story({ args: { value: 0 } })

export const Full = meta.story({ args: { value: 5 } })
