import { MENU_GROUPS } from '../../constants'

export function toMenuGroups(isGuest: boolean) {
  if (!isGuest) return MENU_GROUPS

  const openGroups = MENU_GROUPS.map(({ title, links }) => ({
    title,
    links: links.filter((link) => !link.isStaffOnly),
  }))

  return openGroups.filter(({ links }) => links.length > 0)
}
