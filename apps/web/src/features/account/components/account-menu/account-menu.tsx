'use client'

import { usePathname } from 'next/navigation'
import { ROUTES } from '@/shared/config'
import { AccountMenuList } from '../account-menu-list'
import { AccountMenuDrawer } from './account-menu-drawer'
import styles from './account-menu.module.css'

export function AccountMenu() {
  const pathname = usePathname()

  const isHome = pathname === ROUTES.ACCOUNT

  return (
    <>
      <nav aria-label="Account menu" className={styles.column}>
        <AccountMenuList look="column" />
      </nav>
      {!isHome && (
        <>
          <AccountMenuDrawer />
          <nav aria-label="Account shortcuts" className={styles.tiles}>
            <AccountMenuList look="tiles" />
          </nav>
        </>
      )}
    </>
  )
}
