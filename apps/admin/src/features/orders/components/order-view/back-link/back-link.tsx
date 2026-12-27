import { useLocation } from 'react-router'
import { Icon } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import { readListHref } from '../../../utils'
import styles from './back-link.module.css'

export function BackLink() {
  const location = useLocation()

  const state: unknown = location.state

  return (
    <AppLink href={readListHref(state)} className={styles.back}>
      <Icon name="chevron-left" />
      Back to orders
    </AppLink>
  )
}
