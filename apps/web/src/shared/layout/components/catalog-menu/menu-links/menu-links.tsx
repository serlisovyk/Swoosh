import { NavLink } from '../../nav-link'
import type { MenuLinksProps } from '../../../types'
import styles from './menu-links.module.css'

export function MenuLinks({
  links,
  className = styles.list,
  onFollow,
}: MenuLinksProps) {
  return (
    <ul className={className}>
      {links.map(({ label, href }) => (
        <li key={href}>
          <NavLink href={href} className={styles.link} onClick={onFollow}>
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}
