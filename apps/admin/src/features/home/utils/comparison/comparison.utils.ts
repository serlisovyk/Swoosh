export function toComparisonText(
  total: number,
  previous: number,
  dayCount: number,
  format: (value: number) => string,
): string {
  const text = `Previous ${dayCount} days: ${format(previous)}`

  if (previous === 0 || total === previous) return text

  const percent = Math.round((Math.abs(total - previous) / previous) * 100)

  if (percent === 0) return `${text} (less than 1%)`

  const sign = total > previous ? '+' : '−'

  return `${text} (${sign}${percent}%)`
}
