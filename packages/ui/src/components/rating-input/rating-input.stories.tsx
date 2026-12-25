import preview from '@ui/storybook/preview'
import { RatingInput } from './rating-input'

const meta = preview.meta({
  title: 'RatingInput',
  component: RatingInput,
  args: { label: 'Your rating', name: 'rating' },
})

export const Empty = meta.story()

export const Chosen = meta.story({ args: { defaultValue: 4 } })

export const Wrong = meta.story({
  args: { required: true, error: 'Choose a number of stars' },
})

export const Disabled = meta.story({
  args: { defaultValue: 3, disabled: true },
})

export const Focused = meta.story({
  args: { defaultValue: 3 },
  play: ({ canvas }) => {
    canvas.getByRole('radio', { name: '3 stars' }).focus()
  },
})
