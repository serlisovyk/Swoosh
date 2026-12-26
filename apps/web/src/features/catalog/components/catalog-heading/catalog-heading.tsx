import Link from 'next/link'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { HOME_LINK } from '@/shared/constants'
import { formatProductCount } from '../../utils'
import type { CatalogHeadingProps } from '../../types'
import styles from './catalog-heading.module.css'

export function CatalogHeading({
  section,
  category,
  total,
}: CatalogHeadingProps) {
  const title = category?.name ?? section.title
  const sectionLink = { label: section.title, href: section.path }
  const links = category ? [HOME_LINK, sectionLink] : [HOME_LINK]

  return (
    <>
      <Breadcrumbs as={Link} links={links} current={title} />
      <div className={styles.title}>
        <Heading level={1}>{title}</Heading>
        {total !== undefined && (
          <span className={styles.count}>{formatProductCount(total)}</span>
        )}
      </div>
    </>
  )
}
