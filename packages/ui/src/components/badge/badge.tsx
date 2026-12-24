import { joinClassNames } from '@ui/utils'
import type { BadgeProps } from '@ui/types'
import styles from './badge.module.css'

export function Badge({ variant, children }: BadgeProps) {
  return (
    <span className={joinClassNames(styles.badge, styles[variant])}>
      {children}
    </span>
  )
}
