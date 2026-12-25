import { getNearbyPages, getPageSlots, joinClassNames } from '@ui/utils'
import type { PaginationProps } from '@ui/types'
import { PaginationSlot } from './pagination-slot'
import { PaginationStep } from './pagination-step'
import styles from './pagination.module.css'

export function Pagination({
  currentPage,
  totalPages,
  getHref,
  as: Link = 'a',
  className,
}: PaginationProps) {
  const slots = getPageSlots(currentPage, totalPages)

  if (slots.length === 0) {
    return null
  }

  const nearbyPages = getNearbyPages(currentPage, totalPages)
  const previousPage = Math.min(currentPage - 1, totalPages)

  return (
    <nav
      aria-label="Pagination"
      className={joinClassNames(styles.pagination, className)}
    >
      <ul className={styles.list}>
        <li className={styles.item}>
          <PaginationStep
            page={previousPage}
            totalPages={totalPages}
            label="Back"
            getHref={getHref}
            as={Link}
          />
        </li>
        {slots.map((slot) => (
          <PaginationSlot
            key={slot}
            slot={slot}
            currentPage={currentPage}
            nearbyPages={nearbyPages}
            getHref={getHref}
            as={Link}
          />
        ))}
        <li className={styles.item}>
          <PaginationStep
            page={currentPage + 1}
            totalPages={totalPages}
            label="Next"
            getHref={getHref}
            as={Link}
          />
        </li>
      </ul>
    </nav>
  )
}
