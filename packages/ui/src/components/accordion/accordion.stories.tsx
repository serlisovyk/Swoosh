import preview from '@ui/storybook/preview'
import { Accordion } from './accordion'
import styles from './accordion.module.css'

const SECTIONS = [
  { id: 'season', title: 'Season', names: ['Summer', 'Winter'] },
  { id: 'sport', title: 'Sport', names: ['Running', 'Football', 'Tennis'] },
  {
    id: 'long',
    title: 'A section with a title long enough to take two rows of a phone',
    names: ['Trekking'],
  },
]

const meta = preview.meta({
  title: 'Accordion',
  component: Accordion,
  args: {
    items: SECTIONS.map(({ id, title, names }) => ({
      id,
      title,
      content: names.map((name) => (
        <p key={name}>
          <a href={`#${name.toLowerCase()}`}>{name}</a>
        </p>
      )),
    })),
  },
})

export const Plain = meta.story()

export const Centered = meta.story({ args: { variant: 'centered' } })

export const OnDark = meta.story({
  args: { variant: 'centered', className: styles.dark },
})

export const Opened = meta.story({
  play: ({ canvas }) => {
    canvas.getByText('Season').click()
  },
})
