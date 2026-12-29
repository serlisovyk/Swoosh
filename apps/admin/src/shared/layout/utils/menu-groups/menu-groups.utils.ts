import { MENU_GROUPS } from '../../constants'
import type { MenuViewer } from '../../types'

export function toMenuGroups(viewer: MenuViewer) {
  const openGroups = MENU_GROUPS.map(({ title, links }) => ({
    title,
    links: links.filter((link) => link.viewers?.includes(viewer) ?? true),
  }))

  return openGroups.filter(({ links }) => links.length > 0)
}
