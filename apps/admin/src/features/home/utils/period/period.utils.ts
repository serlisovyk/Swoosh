import { findOption, type LinkTab, type ListChanges } from '@/shared/list'
import { DEFAULT_PERIOD, PERIOD_OPTIONS } from '../../constants'
import type { PeriodOption } from '../../types'

export function readPeriod(searchParams: URLSearchParams): PeriodOption {
  const chosen = findOption(PERIOD_OPTIONS, searchParams.get('days'))

  return chosen ?? DEFAULT_PERIOD
}

export function toPeriodTabs(
  chosen: PeriodOption,
  getHref: (changes: ListChanges) => string,
): LinkTab[] {
  return PERIOD_OPTIONS.map(({ value, label }) => ({
    label,
    href: getHref({ days: value }),
    isCurrent: value === chosen.value,
    count: undefined,
  }))
}
