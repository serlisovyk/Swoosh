'use client'

import { useId, useRef, type FocusEvent } from 'react'
import { Icon } from '@swoosh/ui'
import {
  ALL_PRODUCTS_LINK,
  DROPDOWN_COLLECTION_LINKS,
} from '../../../constants'
import type { CatalogMenuPartProps } from '../../../types'
import { MenuLinks } from '../menu-links'
import styles from './catalog-dropdown.module.css'

export function CatalogDropdown({ categoryLinks }: CatalogMenuPartProps) {
  const panelId = useId()
  const panelRef = useRef<HTMLDivElement>(null)

  const close = () => panelRef.current?.togglePopover(false)

  const handleBlur = ({ currentTarget, relatedTarget }: FocusEvent) => {
    if (relatedTarget && !currentTarget.contains(relatedTarget)) close()
  }

  return (
    <div className={styles.dropdown} onBlur={handleBlur}>
      <button type="button" className={styles.button} popoverTarget={panelId}>
        <Icon name="menu" />
        Catalog
      </button>
      <div ref={panelRef} id={panelId} popover="auto" className={styles.panel}>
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
