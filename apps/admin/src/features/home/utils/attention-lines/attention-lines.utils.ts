import { ATTENTION_LINES } from '../../constants'
import type { AttentionCounts, CountedLine } from '../../types'

export function toCountedLines(
  counts: AttentionCounts,
  canSeeProducts: boolean,
): CountedLine[] {
  const openLines = ATTENTION_LINES.filter(
    ({ isAboutProducts }) => canSeeProducts || !isAboutProducts,
  )

  const countedLines = openLines.map((line) => ({
    ...line,
    count: counts[line.countKey],
  }))

  return countedLines.filter(({ count }) => count > 0)
}
