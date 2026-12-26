import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { SHOP_NAME } from '@swoosh/shared'
import { Icon, IconButtonLink } from '@swoosh/ui'
import { ROUTES } from '@/shared/config'
import {
  CATALOG_SECTION_LINKS,
  HEADER_PAGE_LINKS,
  SIGN_IN_LINK,
} from '../../constants'
import type { CatalogMenuSlotProps } from '../../types'
import { CatalogMenu } from '../catalog-menu'
import { NavLink } from '../nav-link'
import styles from './header.module.css'

export function Header({ catalogMenu }: CatalogMenuSlotProps) {
  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <div className={styles.topContent}>
          <nav aria-label="Pages">
            <ul className={styles.pageLinks}>
              {HEADER_PAGE_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <NavLink href={href}>{label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <NavLink href={SIGN_IN_LINK.HREF} className={styles.signIn}>
            <Icon name="user" />
            {SIGN_IN_LINK.LABEL}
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
                <Suspense fallback={<CatalogMenu />}>
                  {catalogMenu ?? <CatalogMenu />}
                </Suspense>
              </li>
              {CATALOG_SECTION_LINKS.map(({ label, href }) => (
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
