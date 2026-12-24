import preview from '@ui/storybook/preview'
import { IconButton } from './icon-button'

const meta = preview.meta({
  title: 'IconButton',
  component: IconButton,
  args: { icon: 'search', 'aria-label': 'Search' },
})

export const Search = meta.story()

export const Favorites = meta.story({
  args: { icon: 'heart', count: 3, 'aria-label': 'Favorites, 3 items' },
})

export const Cart = meta.story({
  args: { icon: 'handbag', count: 7, 'aria-label': 'Cart, 7 items' },
})

export const MoreThanNinetyNine = meta.story({
  args: { icon: 'handbag', count: 120, 'aria-label': 'Cart, 120 items' },
})

export const InRow = meta.story({
  render: () => (
    <div>
      <IconButton icon="search" aria-label="Search" />
      <IconButton icon="heart" count={3} aria-label="Favorites, 3 items" />
      <IconButton icon="handbag" count={7} aria-label="Cart, 7 items" />
    </div>
  ),
})

export const Disabled = meta.story({ args: { disabled: true } })

export const Focused = meta.story({
  play: ({ canvas }) => {
    canvas.getByRole('button').focus()
  },
})
