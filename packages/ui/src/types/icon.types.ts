import type { ICONS } from '@ui/constants'

export type IconName = keyof typeof ICONS

export type FillableIconName = Extract<IconName, 'heart' | 'star'>

export interface FillableIconProps {
  name: FillableIconName
  isFilled?: boolean
}

export interface OutlineIconProps {
  name: IconName
  isFilled?: never
}

export type IconProps = FillableIconProps | OutlineIconProps
