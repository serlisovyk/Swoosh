import type { ICONS } from '@ui/constants'

export type IconName = keyof typeof ICONS

export interface IconProps {
  name: IconName
}
