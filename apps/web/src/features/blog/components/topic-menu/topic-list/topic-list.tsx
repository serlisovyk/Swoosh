import Link from 'next/link'
import type { TopicListProps } from '../../../types'
import styles from './topic-list.module.css'

export function TopicList({ links }: TopicListProps) {
  return (
    <ul className={styles.list}>
      {links.map(({ label, href, count, isCurrent }) => (
        <li key={href} className={styles.item}>
          <Link
            href={href}
            className={styles.link}
            aria-current={isCurrent ? 'true' : undefined}
          >
            {label} <span>{count}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
