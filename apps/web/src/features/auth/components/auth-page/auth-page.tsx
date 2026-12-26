import Link from 'next/link'
import { Breadcrumbs, Heading } from '@swoosh/ui'
import { HOME_LINK } from '@/shared/constants'
import type { AuthPageProps } from '../../types'
import styles from './auth-page.module.css'

export function AuthPage({ title, children }: AuthPageProps) {
  return (
    <div className={styles.page}>
      <Breadcrumbs as={Link} links={[HOME_LINK]} current={title} />
      <Heading level={1}>{title}</Heading>
      {children}
    </div>
  )
}
