export function readPageNumber(value: string | null, lastPage: number): number {
  const page = Number(value)

  if (!Number.isInteger(page) || page < 1) return 1

  return Math.min(page, lastPage)
}
