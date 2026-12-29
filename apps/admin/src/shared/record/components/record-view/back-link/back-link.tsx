import { useLocation } from 'react-router'
import { Icon } from '@swoosh/ui'
import { AppLink } from '@/shared/components'
import { readListHref } from '../../../utils'
import type { BackLinkProps } from '../../../types'
import styles from './back-link.module.css'

export function BackLink({ listPath, label }: BackLinkProps) {
  const location = useLocation()

  const state: unknown = location.state

  return (
    <AppLink href={readListHref(state, listPath)} className={styles.back}>
      <Icon name="chevron-left" />
      {label}
    </AppLink>
  )
}
