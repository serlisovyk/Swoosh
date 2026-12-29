export function readLastPage(total: number, pageSize: number): number {
  return Math.max(Math.ceil(total / pageSize), 1)
}
