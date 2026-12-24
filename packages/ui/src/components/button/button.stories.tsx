import preview from '@ui/storybook/preview'
import { Button } from './button'

const meta = preview.meta({
  title: 'Button',
  component: Button,
  args: { children: 'Подробнее' },
})

export const Black = meta.story()

export const BlackWithIcon = meta.story({ args: { icon: 'arrow-right' } })

export const BlackDisabled = meta.story({
  args: { icon: 'arrow-right', disabled: true },
})

export const AddToCart = meta.story({
  args: { icon: 'shopping-bag', children: 'Добавить в корзину' },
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
  args: { variant: 'outline', children: 'Оставить отзыв' },
})

export const OutlineDisabled = meta.story({
  args: { variant: 'outline', children: 'Оставить отзыв', disabled: true },
})
