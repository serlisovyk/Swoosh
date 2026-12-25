import preview from '@ui/storybook/preview'
import { Tabs } from './tabs'

const PRODUCT_TABS = [
  {
    id: 'description',
    label: 'Description',
    content: <p>Running shoes with soft cushioning.</p>,
  },
  {
    id: 'specifications',
    label: 'Specifications',
    content: <p>Material: leather.</p>,
  },
  { id: 'reviews', label: 'Reviews', content: <p>No reviews yet.</p> },
]

const CITY_TABS = [
  { id: 'north', label: 'Northern city', content: <p>1 Main Street</p> },
  { id: 'south', label: 'Southern city', content: <p>2 River Street</p> },
]

const meta = preview.meta({
  title: 'Tabs',
  component: Tabs,
  args: { 'aria-label': 'Product', tabs: PRODUCT_TABS },
})

export const Line = meta.story()

export const Framed = meta.story({
  args: { variant: 'framed', 'aria-label': 'Shops', tabs: CITY_TABS },
})

export const WiderThanScreen = meta.story({
  args: {
    tabs: [1, 2, 3, 4, 5, 6, 7, 8].map((number) => ({
      id: `section-${number}`,
      label: `Section number ${number}`,
      content: <p>Content of section {number}.</p>,
    })),
  },
})
