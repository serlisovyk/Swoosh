import type { TopicListProps } from '../../../types'
import { TopicItem } from './topic-item'
import styles from './topic-list.module.css'

export function TopicList({ links }: TopicListProps) {
  return (
    <ul className={styles.list}>
      {links.map((link) => (
        <TopicItem key={link.href} {...link} />
      ))}
    </ul>
  )
}
