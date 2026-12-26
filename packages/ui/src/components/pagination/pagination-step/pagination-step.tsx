import { joinClassNames } from '@ui/utils'
import type { PaginationStepProps } from '@ui/types'
import { PaginationControl } from '../pagination-control'
import { StepContent } from './step-content'
import styles from '../pagination.module.css'

export function PaginationStep({
  page,
  totalPages,
  label,
  target,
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
    <PaginationControl
      page={page}
      target={target}
      className={styles.step}
      aria-label={label}
    >
      <StepContent label={label} />
    </PaginationControl>
  )
}
