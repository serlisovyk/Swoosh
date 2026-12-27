import { describe, expect, test } from '@jest/globals'
import { getNextSort } from './table.utils'

describe('getNextSort', () => {
  test.each([
    ['ascending', 'descending'],
    ['descending', 'ascending'],
  ] as const)('turns %s of the sorted column', (direction, turned) => {
    const nextSort = getNextSort({ columnId: 'total', direction }, 'total')

    expect(nextSort).toEqual({ columnId: 'total', direction: turned })
  })

  test('starts another column descending', () => {
    const sort = { columnId: 'number', direction: 'descending' } as const

    const nextSort = getNextSort(sort, 'total')

    expect(nextSort).toEqual({ columnId: 'total', direction: 'descending' })
  })

  test('starts a column descending when nothing is sorted', () => {
    const nextSort = getNextSort(undefined, 'total')

    expect(nextSort).toEqual({ columnId: 'total', direction: 'descending' })
  })
})
