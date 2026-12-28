import { Drawer, IconButton, useOpen } from '@swoosh/ui'
import type { UserPanelProps } from '../../types'
import { Logo } from '../logo'
import { SideMenu } from '../side-menu'
import styles from './top-bar.module.css'

export function TopBar(props: Partial<UserPanelProps>) {
  const { isOpen, open, close } = useOpen()

  return (
    <>
      <header className={styles.topBar}>
        <IconButton
          icon="menu"
          aria-label="Open menu"
          aria-expanded={isOpen}
          className={styles.button}
          onClick={open}
        />
        <Logo />
      </header>
      <Drawer aria-label="Menu" isOpen={isOpen} onClose={close}>
        <SideMenu {...props} onFollow={close} />
      </Drawer>
    </>
  )
}
