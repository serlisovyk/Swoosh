export function toLeftOutLine(count: number): string {
  const subject = count === 1 ? 'order is' : 'orders are'

  return `${count} ${subject} not in the total: cancelled, or the money was returned.`
}
