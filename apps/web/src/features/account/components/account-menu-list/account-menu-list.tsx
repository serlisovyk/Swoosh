import { ACCOUNT_LINKS, ACCOUNT_PAGE_LINKS } from '../../constants'
import type { AccountMenuListProps } from '../../types'
import { AccountMenuLink } from './account-menu-link'
import { LogOutButton } from './log-out-button'
import styles from './account-menu-list.module.css'

export function AccountMenuList({ look, onChoose }: AccountMenuListProps) {
  const isTiles = look === 'tiles'
  const links = isTiles ? ACCOUNT_PAGE_LINKS : ACCOUNT_LINKS
  const actionStyle = isTiles ? styles.tile : styles.action

  return (
    <ul className={styles[look]}>
      {links.map((link) => (
        <AccountMenuLink
          key={link.href}
          link={link}
          className={actionStyle}
          onChoose={onChoose}
        />
      ))}
      <li>
        <LogOutButton className={actionStyle} onClick={onChoose} />
      </li>
    </ul>
  )
}
