import { Pagination } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import type { ListFooterProps } from '../../types'
import styles from './list-footer.module.css'

export function ListFooter({
  page,
  pageSize,
  shownCount,
  total,
  getPageHref,
  linkAs = AppLink,
}: ListFooterProps) {
  const first = (page - 1) * pageSize + 1
  const last = first + shownCount - 1
  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className={styles.footer}>
      <output className={styles.range}>
        {shownCount > 0 && `${first} to ${last} of ${total}`}
      </output>
      <Pagination
        as={linkAs}
        currentPage={page}
        totalPages={totalPages}
        getHref={getPageHref}
      />
    </div>
  )
}
