import type { NavigationLink } from './navigation.types'

export interface MenuCategory {
  name: string
  slug: string
}

export interface CatalogMenuProps {
  categories?: MenuCategory[]
}

export interface CatalogMenuPartProps {
  categoryLinks: NavigationLink[]
}

export interface DrawerCategoriesProps {
  links: NavigationLink[]
  onFollow: () => void
}

export interface MenuLinksProps {
  links: NavigationLink[]
  className?: string | undefined
  onFollow: () => void
}
