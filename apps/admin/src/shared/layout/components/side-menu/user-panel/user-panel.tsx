import { ROLE_LABELS } from '@/shared/constants'
import type { UserPanelProps } from '../../../types'
import styles from './user-panel.module.css'

export function UserPanel({ user, logOutButton }: UserPanelProps) {
  const { name, email, role } = user

  const shownName = name ?? email
  const roleLabel = ROLE_LABELS[role]

  return (
    <div className={styles.panel}>
      <div>
        <p className={styles.name}>{shownName}</p>
        <p className={styles.role}>{roleLabel}</p>
      </div>
      {logOutButton}
    </div>
  )
}
