import { AppLink } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import { toPageWord } from '../../utils'
import { SITE_PAGE_DETAILS } from '../../constants'
import type { PageCellProps } from '../../types'
import styles from '@/shared/list/styles/row-cell.module.css'

export function PageCell({ page }: PageCellProps) {
  const { name, path } = SITE_PAGE_DETAILS[page]

  return (
    <>
      <AppLink
        href={ROUTES.PAGE_TITLE(toPageWord(page))}
        className={styles.link}
      >
        {name}
      </AppLink>
      <span className={styles.secondary}>{path}</span>
    </>
  )
}
