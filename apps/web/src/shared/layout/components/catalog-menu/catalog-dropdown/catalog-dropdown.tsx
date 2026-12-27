'use client'

import { Icon } from '@swoosh/ui'
import { usePopover } from '@/shared/hooks'
import {
  ALL_PRODUCTS_LINK,
  DROPDOWN_COLLECTION_LINKS,
} from '../../../constants'
import type { CatalogMenuPartProps } from '../../../types'
import { MenuLinks } from '../menu-links'
import styles from './catalog-dropdown.module.css'

export function CatalogDropdown({ categoryLinks }: CatalogMenuPartProps) {
  const { panelId, panelRef, close, closeOnLeave } = usePopover()

  return (
    <div className={styles.dropdown} onBlur={closeOnLeave}>
      <button type="button" className={styles.button} popoverTarget={panelId}>
        <Icon name="menu" />
        Catalog
      </button>
      <div
        ref={panelRef}
        id={panelId}
        popover="auto"
        tabIndex={-1}
        className={styles.panel}
      >
        <div className={styles.columns}>
          <MenuLinks
            links={[ALL_PRODUCTS_LINK, ...categoryLinks]}
            onFollow={close}
          />
          <MenuLinks links={DROPDOWN_COLLECTION_LINKS} onFollow={close} />
        </div>
      </div>
    </div>
  )
}
