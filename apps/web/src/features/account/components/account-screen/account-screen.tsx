'use client'

import { Heading } from '@swoosh/ui'
import { useSession } from '@/shared/session'
import { AccountMenuList } from '../account-menu-list'
import { EmailNotice } from '../email-notice'
import styles from './account-screen.module.css'

export function AccountScreen() {
  const { user } = useSession()

  if (!user) return

  const { name, emailConfirmedAt } = user
  const greeting = name ? `Welcome, ${name}!` : 'Welcome!'

  return (
    <div className={styles.screen}>
      <Heading level={2}>{greeting}</Heading>
      <nav aria-label="Account shortcuts">
        <AccountMenuList look="tiles" />
      </nav>
      {!emailConfirmedAt && <EmailNotice />}
    </div>
  )
}
