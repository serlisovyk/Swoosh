import Link from 'next/link'
import { ButtonLink } from '@swoosh/ui'
import { changeAddress, getCatalogHref } from '../../../utils'
import { NO_FILTERS } from '../../../constants'
import type { NothingMatchesProps } from '../../../types'
import styles from '../catalog-results.module.css'

export function NothingMatches({ address }: NothingMatchesProps) {
  const resetHref = getCatalogHref(changeAddress(address, NO_FILTERS))

  return (
    <div className={styles.message}>
      <p>Nothing matches these filters.</p>
      <ButtonLink as={Link} href={resetHref} variant="outline">
        Reset filters
      </ButtonLink>
    </div>
  )
}
