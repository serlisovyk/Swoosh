import Link from 'next/link'
import { ButtonLink, Heading, Icon } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import type { EmptyStateProps } from '@/shared/types'
import styles from './empty-state.module.css'

export function EmptyState({
  icon,
  title,
  headingLevel,
  children,
}: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name={icon} />
      </span>
      <Heading level={headingLevel} className={styles.heading}>
        {title}
      </Heading>
      <p className={styles.text}>{children}</p>
      <ButtonLink
        as={Link}
        href={ROUTES.CATALOG}
        variant="orange"
        icon="arrow-right"
      >
        Go to the catalog
      </ButtonLink>
    </div>
  )
}
