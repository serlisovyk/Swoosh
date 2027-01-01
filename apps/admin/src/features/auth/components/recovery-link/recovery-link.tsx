import { AppLink } from '@/shared/components'
import type { RecoveryLinkProps } from '../../types'
import styles from '../../styles/auth-form.module.css'

export function RecoveryLink({ href }: RecoveryLinkProps) {
  return (
    <AppLink href={href} className={styles.recoveryLink}>
      Forgot password?
    </AppLink>
  )
}
