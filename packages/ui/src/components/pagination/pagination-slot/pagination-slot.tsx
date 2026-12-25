import type { PaginationSlotProps } from '@ui/types'
import styles from '../pagination.module.css'

export function PaginationSlot({
  slot,
  currentPage,
  nearbyPages,
  getHref,
  as: Link,
}: PaginationSlotProps) {
  if (typeof slot !== 'number') {
    return (
      <li className={styles.wideItem} aria-hidden="true">
        <span className={styles.page}>…</span>
      </li>
    )
  }

  const isNearby = nearbyPages.includes(slot)

  return (
    <li className={isNearby ? styles.item : styles.wideItem}>
      <Link
        href={getHref(slot)}
        className={styles.page}
        aria-label={`Page ${slot}`}
        aria-current={slot === currentPage ? 'page' : undefined}
      >
        {slot}
      </Link>
    </li>
  )
}
