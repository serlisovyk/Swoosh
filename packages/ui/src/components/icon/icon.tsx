import { ICON_SIZE, ICON_STROKE_WIDTH, ICONS } from '@ui/constants'
import type { IconProps } from '@ui/types'

export function Icon({ name, isFilled = false }: IconProps) {
  const LucideIcon = ICONS[name]

  const fill = isFilled ? 'currentColor' : 'none'

  return (
    <LucideIcon size={ICON_SIZE} strokeWidth={ICON_STROKE_WIDTH} fill={fill} />
  )
}
