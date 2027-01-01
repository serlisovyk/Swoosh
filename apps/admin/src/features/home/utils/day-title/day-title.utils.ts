import { DAY_FORMAT, TODAY_NOTE } from '../../constants'

export function toDayLabel(date: string): string {
  return DAY_FORMAT.format(new Date(date))
}

export function toDayTitle(date: string, today: string | undefined): string {
  const label = toDayLabel(date)

  if (date !== today) return label

  return `${label} · ${TODAY_NOTE}`
}
