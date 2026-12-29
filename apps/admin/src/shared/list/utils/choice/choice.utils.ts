import type { FilterOption } from '../../types'

export function findOption<Option extends FilterOption>(
  options: Option[],
  value: string | null,
) {
  return options.find((option) => option.value === value)
}

export function readChoice(options: FilterOption[], value: string | null) {
  return findOption(options, value)?.value ?? ''
}
