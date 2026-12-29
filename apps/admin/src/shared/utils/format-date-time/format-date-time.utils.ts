import { DATE_TIME_FORMAT } from '../../constants'

export function formatDateTime(date: string): string {
  return DATE_TIME_FORMAT.format(new Date(date))
}
