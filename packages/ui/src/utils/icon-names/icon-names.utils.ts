import { ICONS } from '@ui/constants'
import type { IconName } from '@ui/types'

function isIconName(name: string): name is IconName {
  return name in ICONS
}

export function getIconNames(): IconName[] {
  return Object.keys(ICONS).filter(isIconName)
}
