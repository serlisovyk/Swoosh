export function clampQuantity(quantity: number, min: number, max = Infinity) {
  return Math.min(Math.max(quantity, min), max)
}

export function resolveQuantity(
  draft: string,
  previous: number,
  min: number,
  max?: number,
) {
  if (!draft) {
    return previous
  }

  return clampQuantity(Number(draft), min, max)
}
