import { SELECT_PAGE_STEP } from '@ui/constants'

export function getActiveIndexForKey(
  key: string,
  index: number,
  count: number,
): number | undefined {
  const last = count - 1

  switch (key) {
    case 'ArrowDown':
      return Math.min(index + 1, last)
    case 'ArrowUp':
      return Math.max(index - 1, 0)
    case 'PageDown':
      return Math.min(index + SELECT_PAGE_STEP, last)
    case 'PageUp':
      return Math.max(index - SELECT_PAGE_STEP, 0)
    case 'Home':
      return 0
    case 'End':
      return last
    default:
      return
  }
}

export function getOpeningIndex(
  key: string,
  chosenIndex: number,
  count: number,
): number | undefined {
  switch (key) {
    case 'Enter':
    case ' ':
    case 'ArrowDown':
      return Math.max(chosenIndex, 0)
    case 'ArrowUp':
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return
  }
}

export function findOptionIndex(
  names: string[],
  search: string,
  index: number,
): number | undefined {
  const typed = search.toLowerCase()
  const first = typed.charAt(0)
  const isRepeated = typed === first.repeat(typed.length)

  const query = isRepeated ? first : typed
  const start = isRepeated ? index + 1 : Math.max(index, 0)

  const order = names.map((_, offset) => (start + offset) % names.length)

  return order.find((position) =>
    names[position]?.toLowerCase().startsWith(query),
  )
}

export function toggleValue(
  values: string[],
  chosenValues: string[],
  value: string,
): string[] {
  return values.filter((candidate) => {
    const isChosen = chosenValues.includes(candidate)
    const isSwitched = candidate === value

    return isSwitched !== isChosen
  })
}

export function scrollListTo(list: HTMLElement, option: HTMLElement): void {
  const lowest = option.offsetTop + option.offsetHeight - list.clientHeight

  list.scrollTop = Math.min(option.offsetTop, Math.max(list.scrollTop, lowest))
}
