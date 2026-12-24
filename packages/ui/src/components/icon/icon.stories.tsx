import preview from '@ui/storybook/preview'
import { Icon } from './icon'

const meta = preview.meta({ title: 'Icon', component: Icon })

export const ArrowRight = meta.story({ args: { name: 'arrow-right' } })

export const ShoppingBag = meta.story({ args: { name: 'shopping-bag' } })
