import { joinClassNames } from '@ui/utils'
import type { SkeletonProps } from '@ui/types'
import styles from './skeleton.module.css'

export function Skeleton({ className }: SkeletonProps) {
  return (
    <span
      className={joinClassNames(styles.skeleton, className)}
      aria-hidden="true"
    />
  )
}
