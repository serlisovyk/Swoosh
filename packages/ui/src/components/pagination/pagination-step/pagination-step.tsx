import { Icon } from '@ui/components/icon'
import { joinClassNames } from '@ui/utils'
import type { PaginationStepProps } from '@ui/types'
import styles from '../pagination.module.css'

export function PaginationStep({
  page,
  totalPages,
  label,
  getHref,
  as: Link,
}: PaginationStepProps) {
  const isBack = label === 'Back'
  const icon = <Icon name={isBack ? 'arrow-left' : 'arrow-right'} />

  const content = (
    <>
      {isBack && icon}
      <span className={styles.word}>{label}</span>
      {!isBack && icon}
    </>
  )

  if (page < 1 || page > totalPages) {
    return (
      <span
        className={joinClassNames(styles.step, styles.unavailable)}
        aria-hidden="true"
      >
        {content}
      </span>
    )
  }

  return (
    <Link href={getHref(page)} className={styles.step} aria-label={label}>
      {content}
    </Link>
  )
}
