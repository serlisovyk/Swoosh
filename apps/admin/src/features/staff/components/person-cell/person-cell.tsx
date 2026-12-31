import { Badge } from '@swoosh/ui'
import type { PersonProps } from '../../types'
import styles from './person-cell.module.css'
import cellStyles from '@/shared/list/styles/row-cell.module.css'

export function PersonCell({ name, email, isOwn = false }: PersonProps) {
  return (
    <div className={styles.person}>
      <span className={cellStyles.strong}>{name ?? email}</span>
      {isOwn && <Badge variant="frost">You</Badge>}
      {name && <span className={styles.details}>{email}</span>}
    </div>
  )
}
