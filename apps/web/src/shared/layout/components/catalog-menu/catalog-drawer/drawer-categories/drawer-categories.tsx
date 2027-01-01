import { Accordion } from '@swoosh/ui'
import { CATEGORIES_SECTION } from '../../../../constants'
import type { DrawerCategoriesProps } from '../../../../types'
import { MenuLinks } from '../../menu-links'
import styles from '../catalog-drawer.module.css'

export function DrawerCategories({ links, onFollow }: DrawerCategoriesProps) {
  if (links.length === 0) return

  const content = <MenuLinks links={links} onFollow={onFollow} />
  const sections = [{ ...CATEGORIES_SECTION, content }]

  return <Accordion items={sections} className={styles.accordion} />
}
