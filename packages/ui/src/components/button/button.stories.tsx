import preview from '@ui/storybook/preview'
import { Button } from './button'

const meta = preview.meta({
  title: 'Button',
  component: Button,
  args: { children: 'Learn more' },
})

export const Black = meta.story()

export const BlackWithIcon = meta.story({ args: { icon: 'arrow-right' } })

export const BlackDisabled = meta.story({
  args: { icon: 'arrow-right', disabled: true },
})

export const AddToCart = meta.story({
  args: { icon: 'handbag', children: 'Add to cart' },
})

export const BlackFocused = meta.story({
  args: { icon: 'arrow-right' },
  play: ({ canvas }) => {
    canvas.getByRole('button').focus()
  },
})

export const Orange = meta.story({ args: { variant: 'orange' } })

export const OrangeWithIcon = meta.story({
  args: { variant: 'orange', icon: 'arrow-right' },
})

export const OrangeDisabled = meta.story({
  args: { variant: 'orange', icon: 'arrow-right', disabled: true },
})

export const Outline = meta.story({
  args: { variant: 'outline', children: 'Leave a review' },
})

export const OutlineDisabled = meta.story({
  args: { variant: 'outline', children: 'Leave a review', disabled: true },
})

export const BlackLoading = meta.story({ args: { isLoading: true } })

export const BlackWithIconLoading = meta.story({
  args: { icon: 'arrow-right', isLoading: true },
})

export const OrangeLoading = meta.story({
  args: { variant: 'orange', isLoading: true },
})

export const OrangeWithIconLoading = meta.story({
  args: { variant: 'orange', icon: 'arrow-right', isLoading: true },
})

export const OutlineLoading = meta.story({
  args: { variant: 'outline', children: 'Leave a review', isLoading: true },
})

export const OutlineWithIconLoading = meta.story({
  args: {
    variant: 'outline',
    children: 'Leave a review',
    icon: 'arrow-right',
    isLoading: true,
  },
})
