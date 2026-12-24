import preview from '@ui/storybook/preview'
import { getIconNames } from '@ui/utils'
import { Icon } from './icon'

const meta = preview.meta({
  title: 'Icon',
  component: Icon,
  args: { name: 'search' },
})

export const AllIcons = meta.story({
  render: () => (
    <ul>
      {getIconNames().map((name) => (
        <li key={name}>
          <Icon name={name} /> {name}
        </li>
      ))}
    </ul>
  ),
})

export const ArrowRight = meta.story({ args: { name: 'arrow-right' } })

export const Handbag = meta.story({ args: { name: 'handbag' } })

export const HandbagCheck = meta.story({
  args: { name: 'handbag-check' },
})

export const FilledHeart = meta.story({
  args: { name: 'heart', isFilled: true },
})

export const FilledStar = meta.story({
  args: { name: 'star', isFilled: true },
})
