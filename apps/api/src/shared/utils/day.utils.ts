export function toDayStart(moment: Date): Date {
  return new Date(new Date(moment).setUTCHours(0, 0, 0, 0))
}
