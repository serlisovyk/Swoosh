import Image from 'next/image'
import Link from 'next/link'
import { SHOP_NAME } from '@swoosh/shared'
import { Icon, IconButtonLink } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import { NavLink } from '../nav-link'
import styles from './header.module.css'

export function Header() {
  const pageLinks = [
    { label: 'About us', href: ROUTES.ABOUT },
    { label: 'Blog', href: ROUTES.BLOG },
    { label: 'Delivery', href: ROUTES.DELIVERY },
    { label: 'Payment', href: ROUTES.PAYMENT },
    { label: 'Contacts', href: ROUTES.CONTACTS },
    { label: 'Custom order', href: ROUTES.CUSTOM_ORDER },
  ]

  const sectionLinks = [
    { label: "Men's", href: ROUTES.MEN },
    { label: "Women's", href: ROUTES.WOMEN },
    { label: "Kids'", href: ROUTES.KIDS },
    { label: 'Sale', href: ROUTES.SALE },
  ]

  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <div className={styles.topContent}>
          <nav aria-label="Pages">
            <ul className={styles.pageLinks}>
              {pageLinks.map(({ label, href }) => (
                <li key={href}>
                  <NavLink href={href}>{label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <NavLink href={ROUTES.SIGN_IN} className={styles.signIn}>
            <Icon name="user" />
            Sign in / Register
          </NavLink>
        </div>
      </div>
      <div className={styles.mainRow}>
        <div className={styles.bar}>
          <Link href={ROUTES.HOME} className={styles.logo}>
            <Image src="/logo.svg" alt={SHOP_NAME} width={57} height={20} />
          </Link>
          <nav aria-label="Catalog" className={styles.catalog}>
            <ul className={styles.catalogLinks}>
              <li className={styles.menuPlace}>
                <NavLink
                  href={ROUTES.CATALOG}
                  aria-label="Catalog"
                  className={styles.catalogLink}
                >
                  <Icon name="menu" />
                  <span className={styles.catalogLabel}>Catalog</span>
                </NavLink>
              </li>
              {sectionLinks.map(({ label, href }) => (
                <li key={href} className={styles.section}>
                  <NavLink href={href}>{label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.actions}>
            <IconButtonLink
              as={NavLink}
              href={ROUTES.ACCOUNT}
              icon="user"
              aria-label="Account"
              className={styles.account}
            />
            <IconButtonLink
              as={NavLink}
              href={ROUTES.SEARCH}
              icon="search"
              aria-label="Search"
              className={styles.search}
            />
            <IconButtonLink
              as={NavLink}
              href={ROUTES.FAVORITES}
              icon="heart"
              aria-label="Favorites"
            />
            <IconButtonLink
              as={NavLink}
              href={ROUTES.CART}
              icon="handbag"
              aria-label="Cart"
            />
          </div>
        </div>
      </div>
    </header>
  )
}
