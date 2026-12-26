import Link from 'next/link'
import { ButtonLink } from '@swoosh/ui'
import { getBlogHref } from '../../../utils'
import type { PastLastPageProps } from '../../../types'
import styles from '../../../styles/blog-layout.module.css'

export function PastLastPage({ address }: PastLastPageProps) {
  const firstPageHref = getBlogHref({ ...address, page: 1 })

  return (
    <div className={styles.message}>
      <p>Nothing found</p>
      <ButtonLink as={Link} href={firstPageHref} variant="outline">
        Go to the first page
      </ButtonLink>
    </div>
  )
}
