export function clamp(value: number, min: number, max = Infinity) {
  return Math.min(Math.max(value, min), max)
}
