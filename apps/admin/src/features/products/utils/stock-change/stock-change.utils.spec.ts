import { describe, expect, test } from '@jest/globals'
import {
  formatChange,
  parseChange,
  readStockRefusal,
  toStockChanges,
} from './stock-change.utils'

const COLORS = [
  {
    __typename: 'ProductColor' as const,
    id: 'black',
    name: 'Black',
    sizes: [
      { __typename: 'ProductSize' as const, id: 'a', size: 41, stock: 1 },
      { __typename: 'ProductSize' as const, id: 'b', size: 42, stock: 1 },
    ],
  },
]

describe('parseChange', () => {
  test.each([
    ['', 0],
    ['+', 0],
    ['−', 0],
    ['5', 5],
    ['+5', 5],
    ['-2', -2],
    ['−2', -2],
  ])('reads "%s" as %d', (text, change) => {
    expect(parseChange(text)).toBe(change)
  })
})

describe('formatChange', () => {
  test.each([
    [0, ''],
    [5, '+5'],
    [-2, '−2'],
  ])('writes %d as "%s"', (change, text) => {
    expect(formatChange(change)).toBe(text)
  })
})

describe('toStockChanges', () => {
  test('keeps what changes, in the order of the sizes', () => {
    const draft = { b: '−1', a: '+0', gone: '+3' }

    expect(toStockChanges(COLORS, draft)).toEqual([{ sizeId: 'b', change: -1 }])
  })
})

describe('readStockRefusal', () => {
  const changes = [
    { sizeId: 'a', change: -5 },
    { sizeId: 'b', change: -5 },
  ]

  test('names the sizes without enough pairs and notices a gone one', () => {
    const fields = {
      'changes.1.change': 'INVALID',
      'changes.0.sizeId': 'INVALID',
    } as const

    expect(readStockRefusal(fields, changes)).toEqual({
      shortSizeIds: ['b'],
      hasGoneSize: true,
    })
  })

  test('finds nothing in the refusal of something else', () => {
    expect(readStockRefusal({ changes: 'INVALID' }, changes)).toEqual({
      shortSizeIds: [],
      hasGoneSize: false,
    })
  })
})
