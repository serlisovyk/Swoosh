import { Heading } from '@swoosh/ui'
import { PageBreadcrumbs } from '@/shared/components'
import { HOME_LINK } from '@/shared/constants'
import { formatProductCount } from '../../utils'
import { SEARCH_PAGE_NAME } from '../../constants'
import type { CatalogHeadingProps } from '../../types'
import styles from './catalog-heading.module.css'

export function CatalogHeading({
  address,
  category,
  total,
}: CatalogHeadingProps) {
  const { section, search } = address

  const name = category?.name ?? section.title
  const title = search ? `Search results for “${search}”` : name
  const current = search ? SEARCH_PAGE_NAME : name

  const sectionLink = { label: section.title, href: section.path }
  const isInSection = category && !search
  const links = isInSection ? [HOME_LINK, sectionLink] : [HOME_LINK]

  return (
    <>
      <PageBreadcrumbs links={links} current={current} />
      <div className={styles.title}>
        <Heading level={1}>{title}</Heading>
        {total !== undefined && (
          <span className={styles.count}>{formatProductCount(total)}</span>
        )}
      </div>
    </>
  )
}
