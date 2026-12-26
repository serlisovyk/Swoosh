import { ROUTES } from '@/shared/config'
import type { CatalogMenuProps } from '../../types'
import { CatalogDrawer } from './catalog-drawer'
import { CatalogDropdown } from './catalog-dropdown'

export function CatalogMenu({ categories = [] }: CatalogMenuProps) {
  const categoryLinks = categories.map(({ name, slug }) => ({
    label: name,
    href: ROUTES.CATEGORY(slug),
  }))

  return (
    <>
      <CatalogDrawer categoryLinks={categoryLinks} />
      <CatalogDropdown categoryLinks={categoryLinks} />
    </>
  )
}
