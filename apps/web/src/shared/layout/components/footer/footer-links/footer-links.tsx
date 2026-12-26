import { NavLink } from '../../nav-link'
import type { FooterLinksProps } from '../../../types'
import styles from './footer-links.module.css'

export function FooterLinks({ links }: FooterLinksProps) {
  return (
    <ul className={styles.links}>
      {links.map(({ label, href }) => (
        <li key={href}>
          <NavLink href={href}>{label}</NavLink>
        </li>
      ))}
    </ul>
  )
}
