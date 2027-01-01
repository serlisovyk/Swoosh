import { Icon } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import type { AttentionLineItemProps } from '../../../types'
import styles from './attention-line-item.module.css'

export function AttentionLineItem({ line }: AttentionLineItemProps) {
  const { count, label, href } = line

  return (
    <li>
      <AppLink href={href} className={styles.line}>
        <span className={styles.count}>{count}</span>{' '}
        <span className={styles.label}>{label}</span>
        <Icon name="chevron-right" />
      </AppLink>
    </li>
  )
}
