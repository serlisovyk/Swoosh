import {
  CENTS_IN_DOLLAR,
  DAY_AND_MONTH_FORMAT,
  PRICE_FORMAT,
} from '../../constants/format.constants'

export function formatPrice(cents: number): string {
  return PRICE_FORMAT.format(cents / CENTS_IN_DOLLAR)
}

export function formatDate(date: string): string {
  const moment = new Date(date)
  const dayAndMonth = DAY_AND_MONTH_FORMAT.format(moment)

  return `${dayAndMonth} ${moment.getUTCFullYear()}`
}
