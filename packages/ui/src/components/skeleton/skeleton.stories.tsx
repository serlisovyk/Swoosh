import preview from '@ui/storybook/preview'
import { Skeleton } from './skeleton'
import styles from './skeleton.module.css'

const meta = preview.meta({
  title: 'Skeleton',
  component: Skeleton,
  args: { className: styles.line },
})

export const Line = meta.story()

export const Picture = meta.story({ args: { className: styles.picture } })
