import { Select } from '@swoosh/ui'
import { useLeadStatus } from '../../../../../hooks'
import { STATUS_CHOICES } from '../../../../../constants'
import type { LeadStatusProps } from '../../../../../types'
import styles from './lead-status.module.css'

export function LeadStatus(props: LeadStatusProps) {
  const { shownStatus, change } = useLeadStatus(props)

  function handleChange(value: string) {
    const choice = STATUS_CHOICES.find((offered) => offered.value === value)

    if (choice) void change(choice.value)
  }

  return (
    <Select
      label="Status"
      options={STATUS_CHOICES}
      value={shownStatus}
      onValueChange={handleChange}
      className={styles.status}
    />
  )
}
