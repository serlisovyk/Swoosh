import Link from 'next/link'
import { Breadcrumbs } from '@swoosh/ui'
import { toBreadcrumbsData } from '../../utils'
import type { PageBreadcrumbsProps } from '../../types'
import { JsonLd } from '../json-ld'

export function PageBreadcrumbs({ links, current }: PageBreadcrumbsProps) {
  return (
    <>
      <Breadcrumbs as={Link} links={links} current={current} />
      <JsonLd data={toBreadcrumbsData(links, current)} />
    </>
  )
}
