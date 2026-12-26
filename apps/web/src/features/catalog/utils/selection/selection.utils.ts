export function formatSelection(chosen: string[], unit: string) {
  if (chosen.length === 0) return 'Any'

  if (chosen.length > 1) return `${chosen.length} selected`

  return `${chosen[0]}${unit}`
}

export function toggleValue(chosen: string[], value: string) {
  if (!chosen.includes(value)) return [...chosen, value]

  return chosen.filter((item) => item !== value)
}
