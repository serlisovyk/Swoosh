import preview from '@ui/storybook/preview'
import { IconButtonLink } from './icon-button-link'

const meta = preview.meta({
  title: 'IconButtonLink',
  component: IconButtonLink,
  args: { href: '#search', icon: 'search', 'aria-label': 'Search' },
})

export const Search = meta.story()

export const Cart = meta.story({
  args: {
    href: '#cart',
    icon: 'handbag',
    count: 7,
    'aria-label': 'Cart, 7 items',
  },
})
