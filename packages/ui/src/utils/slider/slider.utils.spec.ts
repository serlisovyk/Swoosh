import { describe, expect, test } from '@jest/globals'
import { getSliderPosition, getSliderStops } from './slider.utils'

describe('getSliderStops', () => {
  test('gives a stop for every slide of full width', () => {
    expect(getSliderStops([0, 300, 600], 600)).toEqual([0, 300, 600])
  })

  test('ends where the list ends when several slides are in view', () => {
    const starts = [0, 110, 220, 330, 440, 550]

    expect(getSliderStops(starts, 330)).toEqual([0, 110, 220, 330])
  })

  test('gives one stop when all slides fit', () => {
    expect(getSliderStops([0, 110], 0)).toEqual([0])
  })

  test('gives one stop without slides', () => {
    expect(getSliderStops([], 0)).toEqual([0])
  })

  test('takes a rounding of the browser for no movement', () => {
    expect(getSliderStops([0, 100.33, 200.66], 1)).toEqual([0])
    expect(getSliderStops([0, 299.5, 599.5], 600)).toEqual([0, 299.5, 599.5])
    expect(getSliderStops([0, 299.6, 300.4], 600)).toEqual([0, 299.6])
  })
})

describe('getSliderPosition', () => {
  const stops = [0, 300, 450]

  test.each([
    [0, 0],
    [149, 0],
    [151, 1],
    [300, 1],
    [376, 2],
    [450, 2],
    [-20, 0],
    [480, 2],
  ])('takes a scroll of %p for the stop %p', (scrollLeft, position) => {
    expect(getSliderPosition(stops, scrollLeft)).toBe(position)
  })
})
