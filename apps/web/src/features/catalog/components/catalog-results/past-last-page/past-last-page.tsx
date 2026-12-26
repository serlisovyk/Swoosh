import Link from 'next/link'
import { ButtonLink } from '@swoosh/ui'
import { getCatalogHref } from '../../../utils'
import type { PastLastPageProps } from '../../../types'
import styles from '../catalog-results.module.css'

export function PastLastPage({ address }: PastLastPageProps) {
  const firstPageHref = getCatalogHref({ ...address, page: 1 })

  return (
    <div className={styles.message}>
      <p>Nothing found</p>
      <ButtonLink as={Link} href={firstPageHref} variant="outline">
        Go to the first page
      </ButtonLink>
    </div>
  )
}
