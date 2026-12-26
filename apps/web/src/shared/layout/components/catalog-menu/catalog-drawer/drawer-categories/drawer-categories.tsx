import { Accordion } from '@swoosh/ui'
import type { DrawerCategoriesProps } from '../../../../types'
import { MenuLinks } from '../../menu-links'
import styles from '../catalog-drawer.module.css'

export function DrawerCategories({ links, onFollow }: DrawerCategoriesProps) {
  if (links.length === 0) return

  const sections = [
    {
      id: 'categories',
      title: 'Categories',
      content: <MenuLinks links={links} onFollow={onFollow} />,
    },
  ]

  return <Accordion items={sections} className={styles.accordion} />
}
