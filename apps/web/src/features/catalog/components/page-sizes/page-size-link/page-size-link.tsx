import Link from 'next/link'
import { changeAddress, getCatalogHref } from '../../../utils'
import type { PageSizeLinkProps } from '../../../types'
import styles from './page-size-link.module.css'

export function PageSizeLink({ address, size }: PageSizeLinkProps) {
  const href = getCatalogHref(changeAddress(address, { pageSize: size }))
  const current = size === address.pageSize ? 'true' : undefined

  return (
    <Link className={styles.link} href={href} aria-current={current}>
      {size}
    </Link>
  )
}
