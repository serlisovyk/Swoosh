'use client'

import { Drawer, Icon } from '@swoosh/ui'
import { SearchForm } from '@/shared/components'
import { useOpen } from '@/shared/hooks'
import { useAccountLink } from '../../../hooks'
import {
  ALL_PRODUCTS_LINK,
  CATALOG_SECTION_LINKS,
  HEADER_PAGE_LINKS,
  MENU_COLLECTION_LINKS,
} from '../../../constants'
import type { CatalogMenuPartProps } from '../../../types'
import { MenuLinks } from '../menu-links'
import { DrawerCategories } from './drawer-categories'
import styles from './catalog-drawer.module.css'

export function CatalogDrawer({ categoryLinks }: CatalogMenuPartProps) {
  const { isOpen, open, close } = useOpen()
  const accountLink = useAccountLink()

  return (
    <>
      <button
        type="button"
        className={styles.burger}
        aria-label="Catalog"
        aria-expanded={isOpen}
        onClick={open}
      >
        <Icon name="menu" />
        <span className={styles.label}>Catalog</span>
      </button>
      <Drawer aria-label="Catalog" isOpen={isOpen} onClose={close}>
        <SearchForm variant="drawer" onSubmit={close} />
        <p className={styles.title}>Catalog</p>
        <div className={styles.group}>
          <MenuLinks links={[ALL_PRODUCTS_LINK]} onFollow={close} />
          <DrawerCategories links={categoryLinks} onFollow={close} />
          <MenuLinks links={MENU_COLLECTION_LINKS} onFollow={close} />
        </div>
        <MenuLinks
          links={CATALOG_SECTION_LINKS}
          className={styles.catalogSections}
          onFollow={close}
        />
        <MenuLinks
          links={[...HEADER_PAGE_LINKS, accountLink]}
          className={styles.pages}
          onFollow={close}
        />
      </Drawer>
    </>
  )
}
