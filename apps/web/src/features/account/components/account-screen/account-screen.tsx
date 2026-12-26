'use client'

import { Heading } from '@swoosh/ui'
import { useSession } from '@/shared/session'
import { LogOutButton } from './log-out-button'
import styles from './account-screen.module.css'

export function AccountScreen() {
  const { user } = useSession()

  if (!user) return

  const { name } = user
  const greeting = name ? `Welcome, ${name}!` : 'Welcome!'

  return (
    <div className={styles.screen}>
      <Heading level={2}>{greeting}</Heading>
      <LogOutButton />
    </div>
  )
}
