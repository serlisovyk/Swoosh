import preview from '@ui/storybook/preview'
import { ButtonLink } from './button-link'

const meta = preview.meta({
  title: 'ButtonLink',
  component: ButtonLink,
  args: { href: '#catalog', children: 'Catalog' },
})

export const Black = meta.story({ args: { icon: 'arrow-right' } })

export const Orange = meta.story({
  args: { variant: 'orange', icon: 'arrow-right' },
})

export const Outline = meta.story({ args: { variant: 'outline' } })
