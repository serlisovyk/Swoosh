import { NavLink } from 'react-router'
import { Icon } from '@swoosh/ui'
import { MENU_GROUPS } from '../../constants'
import type { SideMenuProps } from '../../types'
import { Logo } from '../logo'
import { UserPanel } from './user-panel'
import styles from './side-menu.module.css'

export function SideMenu({ user, logOutButton, onFollow }: SideMenuProps) {
  return (
    <div className={styles.menu}>
      <div className={styles.logo}>
        <Logo />
      </div>
      <nav aria-label="Sections">
        {MENU_GROUPS.map(({ title, links }) => (
          <div key={title}>
            <p className={styles.title}>{title}</p>
            <ul className={styles.links}>
              {links.map(({ label, href, icon }) => (
                <li key={href}>
                  <NavLink to={href} className={styles.link} onClick={onFollow}>
                    <Icon name={icon} />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {user && <UserPanel user={user} logOutButton={logOutButton} />}
    </div>
  )
}
