import { Button } from '@swoosh/ui'
import { toPersonName } from '../../utils/person-name'
import { toRoleButtonId } from '../../utils/row-focus'
import type { StaffActionsProps } from '../../types'
import styles from './staff-actions.module.css'

export function StaffActions({ account, onChangeRole }: StaffActionsProps) {
  return (
    <Button
      id={toRoleButtonId(account.id)}
      variant="outline"
      aria-label={`Change role of ${toPersonName(account)}`}
      className={styles.button}
      onClick={() => onChangeRole(account)}
    >
      Change role
    </Button>
  )
}
