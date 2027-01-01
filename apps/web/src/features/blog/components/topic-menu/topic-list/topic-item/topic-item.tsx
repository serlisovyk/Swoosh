import Link from 'next/link'
import type { TopicLink } from '../../../../types'
import styles from '../topic-list.module.css'

export function TopicItem({ label, href, count, isCurrent }: TopicLink) {
  const current = isCurrent ? 'true' : undefined

  return (
    <li className={styles.item}>
      <Link href={href} className={styles.link} aria-current={current}>
        {label} <span>{count}</span>
      </Link>
    </li>
  )
}
