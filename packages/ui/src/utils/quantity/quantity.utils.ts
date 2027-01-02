import { clamp } from '@ui/utils/clamp'

export function resolveQuantity(
  draft: string,
  previous: number,
  min: number,
  max?: number,
) {
  if (!draft) {
    return previous
  }

  return clamp(Number(draft), min, max)
}
