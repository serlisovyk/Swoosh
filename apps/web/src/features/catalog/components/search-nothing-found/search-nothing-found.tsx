import Link from 'next/link'
import { ButtonLink, Icon } from '@swoosh/ui'
import { SearchForm } from '@/shared/components'
import { ROUTES } from '@/shared/config'
import styles from './search-nothing-found.module.css'

export function SearchNothingFound() {
  return (
    <div className={styles.nothing}>
      <div className={styles.message}>
        <span className={styles.icon}>
          <Icon name="circle-alert" />
        </span>
        <p className={styles.text}>
          Nothing was found for your search. Check the spelling or try to refine
          it.
        </p>
      </div>
      <SearchForm variant="box" />
      <ButtonLink
        as={Link}
        href={ROUTES.CATALOG}
        variant="orange"
        icon="arrow-right"
        className={styles.button}
      >
        Go to the catalog
      </ButtonLink>
    </div>
  )
}
