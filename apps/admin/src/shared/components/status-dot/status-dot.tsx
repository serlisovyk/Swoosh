import type { StatusDotProps } from '../../types'
import styles from './status-dot.module.css'

export function StatusDot({ tone, children }: StatusDotProps) {
  return (
    <span className={styles.status} data-tone={tone}>
      {children}
    </span>
  )
}
