'use client'

import { Drawer, Icon } from '@swoosh/ui'
import { useOpen } from '@/shared/hooks'
import { AccountMenuList } from '../../account-menu-list'
import styles from './account-menu-drawer.module.css'

export function AccountMenuDrawer() {
  const { isOpen, open, close } = useOpen()

  return (
    <>
      <button
        type="button"
        className={styles.opener}
        aria-expanded={isOpen}
        onClick={open}
      >
        <Icon name="menu" />
        Open account menu
      </button>
      <Drawer aria-label="Account menu" isOpen={isOpen} onClose={close}>
        <nav aria-label="Account menu">
          <AccountMenuList look="column" onChoose={close} />
        </nav>
      </Drawer>
    </>
  )
}
