import { describe, expect, test } from '@jest/globals'
import {
  findOptionIndex,
  getActiveIndexForKey,
  getOpeningIndex,
  toggleValue,
} from '.'

const NAMES = ['Black', 'Blue', 'Brown', 'Dark grey', 'White']

describe('getActiveIndexForKey', () => {
  test.each([
    ['ArrowDown', 0, 1],
    ['ArrowDown', 24, 24],
    ['ArrowUp', 3, 2],
    ['ArrowUp', 0, 0],
    ['Home', 12, 0],
    ['End', 12, 24],
    ['PageDown', 3, 13],
    ['PageDown', 20, 24],
    ['PageUp', 13, 3],
    ['PageUp', 4, 0],
  ])('%s at option %i of 25 leads to %i', (key, index, expected) => {
    expect(getActiveIndexForKey(key, index, 25)).toBe(expected)
  })

  test.each(['ArrowLeft', 'Enter', 'a'])('leaves %s alone', (key) => {
    expect(getActiveIndexForKey(key, 0, 25)).toBeUndefined()
  })
})

describe('getOpeningIndex', () => {
  test.each([
    ['Enter', 2, 2],
    [' ', -1, 0],
    ['ArrowDown', 2, 2],
    ['ArrowUp', 2, 0],
    ['Home', 2, 0],
    ['End', 2, 4],
  ])('opens on %p with option %i chosen at %i', (key, chosen, expected) => {
    expect(getOpeningIndex(key, chosen, 5)).toBe(expected)
  })

  test.each(['Tab', 'Escape', 'PageDown'])('does not open on %s', (key) => {
    expect(getOpeningIndex(key, 2, 5)).toBeUndefined()
  })
})

describe('findOptionIndex', () => {
  test.each([
    ['b', -1, 0],
    ['b', 0, 1],
    ['b', 2, 0],
    ['bb', 0, 1],
    ['bl', 1, 1],
    ['br', 0, 2],
    ['dark g', 0, 3],
    ['W', 0, 4],
  ])('finds %p from option %i at %i', (search, index, expected) => {
    expect(findOptionIndex(NAMES, search, index)).toBe(expected)
  })

  test('finds nothing when no name starts so', () => {
    expect(findOptionIndex(NAMES, 'x', 0)).toBeUndefined()
  })

  test('finds nothing in an empty list', () => {
    expect(findOptionIndex([], 'b', -1)).toBeUndefined()
  })
})

describe('toggleValue', () => {
  test.each([
    [['white'], 'black', ['black', 'white']],
    [['black', 'white'], 'black', ['white']],
    [[], 'blue', ['blue']],
  ])('switches in %p the value %p', (chosen, value, expected) => {
    const values = ['black', 'blue', 'white']

    expect(toggleValue(values, chosen, value)).toEqual(expected)
  })
})
