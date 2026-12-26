import { joinClassNames } from '@ui/utils'
import type { PaginationStepProps } from '@ui/types'
import { StepContent } from './step-content'
import styles from '../pagination.module.css'

export function PaginationStep({
  page,
  totalPages,
  label,
  getHref,
  as: Link,
}: PaginationStepProps) {
  if (page < 1 || page > totalPages) {
    return (
      <span
        className={joinClassNames(styles.step, styles.unavailable)}
        aria-hidden="true"
      >
        <StepContent label={label} />
      </span>
    )
  }

  return (
    <Link href={getHref(page)} className={styles.step} aria-label={label}>
      <StepContent label={label} />
    </Link>
  )
}
