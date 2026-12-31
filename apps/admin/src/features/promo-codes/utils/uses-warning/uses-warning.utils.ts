export function toUsesWarning(
  maxUses: string,
  uses: number,
): string | undefined {
  const limit = Number(maxUses.trim())

  const isLimit = limit >= 1

  if (!isLimit || uses < limit) return

  const times = uses === 1 ? 'time' : 'times'

  return `Used ${uses} ${times} already: the code will not work.`
}
